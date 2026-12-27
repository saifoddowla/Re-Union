const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Post, Comment, Report, ModerationAuditLog } = require('../models');

const TARGET_MODELS = { Post, Comment };
const { decodeCursor, cursorFilter, buildPage } = require('../utils/cursor');
const { logAction } = require('../utils/audit');
const { notify } = require('../utils/notify');
const { maskUserRole } = require('../utils/publicRole');

const AUTHOR_FIELDS = 'name photo batch profession memberId role';
const ACTOR_FIELDS = 'name role';
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const clampLimit = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return DEFAULT_LIMIT;
  return Math.min(Math.max(n, 1), MAX_LIMIT);
};

// Full post view for moderators — nothing hidden EXCEPT the secret owner identity:
// if the owner ever authored/reviewed/pinned/removed, present it as a plain admin
// so its hidden role never surfaces to another staff member.
const serializeModPost = (post) => {
  const p = typeof post.toObject === 'function' ? post.toObject() : post;
  ['author', 'reviewedBy', 'pinnedBy', 'removedBy'].forEach((k) => maskUserRole(p[k]));
  return p;
};

const loadPost = async (id) => {
  const post = await Post.findById(id);
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');
  return post;
};

// Shared tail for a moderation action: stamp reviewer, persist, audit, notify.
const finalize = async ({ post, req, action, reason = '', prevStatus, notifyType, messageBn }) => {
  post.reviewedBy = req.user._id;
  post.reviewedAt = new Date();
  post.lastModerationAction = action;
  await post.save();

  await logAction({
    actor: req.user._id,
    action,
    targetType: 'Post',
    target: post._id,
    reason,
    metadata: { prevStatus, newStatus: post.status },
    req,
  });

  if (notifyType && messageBn) {
    await notify({
      recipient: post.author,
      actor: req.user._id,
      type: notifyType,
      entityType: 'Post',
      entity: post._id,
      post: post._id,
      messageBn,
    });
  }

  await post.populate('author', AUTHOR_FIELDS);
  return serializeModPost(post);
};

// ── Queues & lists ────────────────────────────────────────

// GET /api/admin/moderation/queue — pending posts, oldest first.
exports.queue = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'submittedAt' ? decodedRaw : null;

  const docs = await Post.find({ status: 'pending', ...cursorFilter(decoded, 1) })
    .sort({ submittedAt: 1, _id: 1 })
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'submittedAt');
  items.forEach((it) => maskUserRole(it.author)); // keep the hidden owner masked
  res.json({ success: true, data: { posts: items, nextCursor } });
});

// GET /api/admin/moderation/posts?status=&q= — browse/search posts, newest first.
exports.listPosts = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const filter = { ...cursorFilter(decoded, -1) };
  const validStatuses = ['draft', 'pending', 'approved', 'rejected', 'hidden', 'removed'];
  if (validStatuses.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q && typeof req.query.q === 'string') filter.$text = { $search: req.query.q };

  const docs = await Post.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  items.forEach((it) => maskUserRole(it.author)); // keep the hidden owner masked
  res.json({ success: true, data: { posts: items, nextCursor } });
});

// GET /api/admin/moderation/posts/:id — full detail.
exports.getPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('author', AUTHOR_FIELDS)
    .populate('reviewedBy', ACTOR_FIELDS)
    .populate('pinnedBy', ACTOR_FIELDS)
    .populate('removedBy', ACTOR_FIELDS);
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');
  res.json({ success: true, data: serializeModPost(post) });
});

// ── Actions ───────────────────────────────────────────────

// POST /approve — publish a pending/rejected/hidden post.
exports.approve = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  const prevStatus = post.status;
  if (post.status === 'removed') throw ApiError.badRequest('মুছে ফেলা পোস্ট অনুমোদন করা যায় না');

  post.status = 'approved';
  if (!post.publishedAt) post.publishedAt = new Date();
  post.rejectionReason = '';
  post.hiddenReason = '';

  const data = await finalize({
    post, req, action: 'approve', prevStatus,
    notifyType: 'post_approved',
    messageBn: 'আপনার পোস্টটি অনুমোদিত হয়েছে ✅',
  });
  res.json({ success: true, data });
});

// POST /reject — decline a post with an optional reason.
exports.reject = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  const prevStatus = post.status;
  if (post.status === 'removed') throw ApiError.badRequest('মুছে ফেলা পোস্ট প্রত্যাখ্যান করা যায় না');
  const reason = (req.body.reason || '').toString().slice(0, 500);

  post.status = 'rejected';
  post.rejectionReason = reason;
  post.publishedAt = null;

  const data = await finalize({
    post, req, action: 'reject', prevStatus, reason,
    notifyType: 'post_rejected',
    messageBn: reason ? `আপনার পোস্টটি অনুমোদিত হয়নি — ${reason}` : 'আপনার পোস্টটি অনুমোদিত হয়নি',
  });
  res.json({ success: true, data });
});

// POST /hide — take a live post down (soft, reversible).
exports.hide = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  const prevStatus = post.status;
  if (post.status === 'removed') throw ApiError.badRequest('মুছে ফেলা পোস্ট আড়াল করা যায় না');
  const reason = (req.body.reason || '').toString().slice(0, 500);

  post.status = 'hidden';
  post.hiddenReason = reason;

  const data = await finalize({
    post, req, action: 'hide', prevStatus, reason,
    notifyType: 'post_hidden',
    messageBn: 'আপনার একটি পোস্ট সাময়িকভাবে আড়াল করা হয়েছে',
  });
  res.json({ success: true, data });
});

// POST /unhide — restore a hidden post to public.
exports.unhide = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  const prevStatus = post.status;
  if (post.status !== 'hidden') throw ApiError.badRequest('শুধুমাত্র আড়াল করা পোস্ট আবার দেখানো যায়');

  post.status = 'approved';
  post.hiddenReason = '';
  if (!post.publishedAt) post.publishedAt = new Date();

  const data = await finalize({
    post, req, action: 'unhide', prevStatus,
    notifyType: 'post_approved',
    messageBn: 'আপনার পোস্টটি আবার দৃশ্যমান করা হয়েছে',
  });
  res.json({ success: true, data });
});

// POST /pin — pin an approved post to the top of the feed.
exports.pin = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  if (post.status !== 'approved') throw ApiError.badRequest('শুধুমাত্র অনুমোদিত পোস্ট পিন করা যায়');

  post.isPinned = true;
  post.pinnedAt = new Date();
  post.pinnedBy = req.user._id;
  await post.save();
  await logAction({ actor: req.user._id, action: 'pin', targetType: 'Post', target: post._id, req });
  await post.populate('author', AUTHOR_FIELDS);
  res.json({ success: true, data: serializeModPost(post) });
});

// POST /unpin
exports.unpin = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  post.isPinned = false;
  post.pinnedAt = undefined;
  post.pinnedBy = undefined;
  await post.save();
  await logAction({ actor: req.user._id, action: 'unpin', targetType: 'Post', target: post._id, req });
  await post.populate('author', AUTHOR_FIELDS);
  res.json({ success: true, data: serializeModPost(post) });
});

// DELETE /posts/:id — moderator soft-remove (policy violation).
exports.remove = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  const prevStatus = post.status;
  const reason = (req.body.reason || '').toString().slice(0, 500);
  if (post.status === 'removed') return res.json({ success: true, message: 'পোস্টটি ইতিমধ্যে সরানো হয়েছে' });

  post.status = 'removed';
  post.removedAt = new Date();
  post.removedBy = req.user._id;
  post.isPinned = false;

  const data = await finalize({
    post, req, action: 'soft_delete', prevStatus, reason,
    notifyType: 'post_removed',
    messageBn: 'আপনার একটি পোস্ট নীতিমালা লঙ্ঘনের কারণে সরিয়ে ফেলা হয়েছে',
  });
  res.json({ success: true, data });
});

// POST /restore — bring a removed post back into the review queue.
exports.restore = asyncHandler(async (req, res) => {
  const post = await loadPost(req.params.id);
  const prevStatus = post.status;
  if (post.status !== 'removed') throw ApiError.badRequest('শুধুমাত্র সরানো পোস্ট পুনরুদ্ধার করা যায়');

  post.status = 'pending';
  post.removedAt = undefined;
  post.removedBy = undefined;
  post.submittedAt = post.submittedAt || new Date();

  const data = await finalize({ post, req, action: 'restore', prevStatus });
  res.json({ success: true, data });
});

// ── Comment moderation ────────────────────────────────────
// Post.counts.comments tracks NON-removed comments; parent.counts.replies likewise.
const adjustCommentCounts = async (comment, delta) => {
  await Post.findByIdAndUpdate(comment.post, { $inc: { 'counts.comments': delta } });
  if (comment.parent) await Comment.findByIdAndUpdate(comment.parent, { $inc: { 'counts.replies': delta } });
};

const loadComment = async (id) => {
  const comment = await Comment.findById(id);
  if (!comment) throw ApiError.notFound('মন্তব্য পাওয়া যায়নি');
  return comment;
};

const auditComment = (req, action, comment, reason, prevStatus) =>
  logAction({
    actor: req.user._id,
    action,
    targetType: 'Comment',
    target: comment._id,
    reason,
    metadata: { prevStatus, newStatus: comment.status, post: comment.post },
    req,
  });

// POST /comments/:id/hide
exports.hideComment = asyncHandler(async (req, res) => {
  const comment = await loadComment(req.params.id);
  const prevStatus = comment.status;
  if (comment.status === 'removed') throw ApiError.badRequest('মুছে ফেলা মন্তব্য আড়াল করা যায় না');
  const reason = (req.body.reason || '').toString().slice(0, 500);

  comment.status = 'hidden';
  comment.hiddenReason = reason;
  await comment.save();
  await auditComment(req, 'hide_comment', comment, reason, prevStatus);
  await notify({ recipient: comment.author, actor: req.user._id, type: 'comment_hidden', entityType: 'Comment', entity: comment._id, post: comment.post, messageBn: 'আপনার একটি মন্তব্য আড়াল করা হয়েছে' });
  res.json({ success: true, data: comment });
});

// POST /comments/:id/unhide
exports.unhideComment = asyncHandler(async (req, res) => {
  const comment = await loadComment(req.params.id);
  const prevStatus = comment.status;
  if (comment.status !== 'hidden') throw ApiError.badRequest('শুধুমাত্র আড়াল করা মন্তব্য আবার দেখানো যায়');
  comment.status = 'visible';
  comment.hiddenReason = '';
  await comment.save();
  await auditComment(req, 'unhide_comment', comment, '', prevStatus);
  res.json({ success: true, data: comment });
});

// DELETE /comments/:id — moderator remove
exports.removeCommentMod = asyncHandler(async (req, res) => {
  const comment = await loadComment(req.params.id);
  const prevStatus = comment.status;
  const reason = (req.body.reason || '').toString().slice(0, 500);
  if (comment.status === 'removed') return res.json({ success: true, message: 'মন্তব্যটি ইতিমধ্যে সরানো হয়েছে' });

  const wasCounted = comment.status === 'visible' || comment.status === 'hidden';
  comment.status = 'removed';
  comment.removedAt = new Date();
  comment.removedBy = req.user._id;
  await comment.save();
  if (wasCounted) await adjustCommentCounts(comment, -1);
  await auditComment(req, 'remove_comment', comment, reason, prevStatus);
  await notify({ recipient: comment.author, actor: req.user._id, type: 'comment_removed', entityType: 'Comment', entity: comment._id, post: comment.post, messageBn: 'আপনার একটি মন্তব্য নীতিমালা লঙ্ঘনের কারণে সরিয়ে ফেলা হয়েছে' });
  res.json({ success: true, data: comment });
});

// POST /comments/:id/restore
exports.restoreComment = asyncHandler(async (req, res) => {
  const comment = await loadComment(req.params.id);
  const prevStatus = comment.status;
  if (comment.status !== 'removed') throw ApiError.badRequest('শুধুমাত্র সরানো মন্তব্য পুনরুদ্ধার করা যায়');
  comment.status = 'visible';
  comment.removedAt = undefined;
  comment.removedBy = undefined;
  await comment.save();
  await adjustCommentCounts(comment, 1);
  await auditComment(req, 'restore_comment', comment, '', prevStatus);
  res.json({ success: true, data: comment });
});

// ── Reports ───────────────────────────────────────────────
const REPORT_STATUSES = ['open', 'reviewing', 'resolved', 'dismissed'];
const REPORTER_FIELDS = 'name memberId photo batch';

// GET /api/admin/moderation/reports?status= — report queue, newest first.
exports.listReports = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const filter = { ...cursorFilter(decoded, -1) };
  if (REPORT_STATUSES.includes(req.query.status)) filter.status = req.query.status;

  const docs = await Report.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('reporter', REPORTER_FIELDS)
    .populate('reviewedBy', ACTOR_FIELDS)
    .populate({ path: 'target', select: 'bodyText bodyHtml status author counts post' })
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  res.json({ success: true, data: { reports: items, nextCursor } });
});

// GET /api/admin/moderation/reports/:id
exports.getReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id)
    .populate('reporter', REPORTER_FIELDS)
    .populate('reviewedBy', ACTOR_FIELDS)
    .populate({ path: 'target', select: 'bodyText bodyHtml status author counts post' });
  if (!report) throw ApiError.notFound('রিপোর্ট পাওয়া যায়নি');
  res.json({ success: true, data: report });
});

// Shared close logic: an open/reviewing report being closed drops the open-count.
const closeReport = async (req, report, status, action) => {
  const prev = report.status;
  report.status = status;
  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();
  report.resolutionNote = (req.body.note || '').toString().slice(0, 1000);
  await report.save();

  if (['open', 'reviewing'].includes(prev)) {
    const Model = TARGET_MODELS[report.targetType];
    if (Model) await Model.findByIdAndUpdate(report.target, { $inc: { 'counts.reports': -1 } });
  }

  await logAction({
    actor: req.user._id,
    action,
    targetType: report.targetType,
    target: report.target,
    reason: report.resolutionNote,
    metadata: { reportId: report._id, prevStatus: prev, reportReason: report.reason },
    req,
  });
  return report;
};

// Re-populate a report so the response matches listReports (avoids blanking the
// reporter/target in the moderation UI when it swaps in the action response).
const populateReport = (report) =>
  report.populate([
    { path: 'reporter', select: REPORTER_FIELDS },
    { path: 'reviewedBy', select: ACTOR_FIELDS },
    { path: 'target', select: 'bodyText bodyHtml status author counts post' },
  ]);

// POST /api/admin/moderation/reports/:id/resolve
exports.resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound('রিপোর্ট পাওয়া যায়নি');
  await closeReport(req, report, 'resolved', 'resolve_report');
  await populateReport(report);
  res.json({ success: true, data: report });
});

// POST /api/admin/moderation/reports/:id/dismiss
exports.dismissReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound('রিপোর্ট পাওয়া যায়নি');
  await closeReport(req, report, 'dismissed', 'dismiss_report');
  await populateReport(report);
  res.json({ success: true, data: report });
});

// ── Audit log ─────────────────────────────────────────────

// GET /api/admin/moderation/audit — recent moderation actions (admin only).
exports.auditLog = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const filter = { ...cursorFilter(decoded, -1) };
  if (req.query.target) filter.target = req.query.target;

  const docs = await ModerationAuditLog.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('actor', ACTOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  // Mask the hidden owner in the actor list so its actions read as an admin's.
  items.forEach((it) => maskUserRole(it.actor));
  res.json({ success: true, data: { entries: items, nextCursor } });
});
