const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Post, Comment } = require('../models');
const { sanitizeRich, sanitizePlain, isEmptyContent } = require('../utils/sanitizeContent');
const { decodeCursor, cursorFilter, buildPage } = require('../utils/cursor');
const { getMyReactions } = require('../utils/reactionState');
const { notify } = require('../utils/notify');
const { maskRole } = require('../utils/publicRole');

const AUTHOR_FIELDS = 'name photo batch profession memberId role';
const MAX_DEPTH = 3;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const clampLimit = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return DEFAULT_LIMIT;
  return Math.min(Math.max(n, 1), MAX_LIMIT);
};

const isMod = (viewer) => viewer && ['moderator', 'admin', 'owner'].includes(viewer.role);

// What a viewer is allowed to see: moderators see all; others see visible
// comments plus hidden/removed ones that still have replies (to keep threads intact).
const visibilityFilter = (viewer) =>
  isMod(viewer)
    ? {}
    : { $or: [{ status: 'visible' }, { status: { $in: ['hidden', 'removed'] }, 'counts.replies': { $gt: 0 } }] };

// Shape a comment for output. Removed / (hidden-to-viewer) comments become tombstones
// so the thread structure survives without leaking content.
const serializeComment = (comment, viewer, myReaction = null) => {
  const c = typeof comment.toObject === 'function' ? comment.toObject() : comment;
  const authorId = c.author && (c.author._id || c.author);
  const isOwner = viewer && authorId && String(authorId) === String(viewer._id);
  const mod = isMod(viewer);

  const removed = c.status === 'removed';
  const hiddenFromViewer = c.status === 'hidden' && !isOwner && !mod;

  if (removed || hiddenFromViewer) {
    return {
      _id: c._id,
      post: c.post,
      parent: c.parent,
      depth: c.depth,
      status: c.status,
      isDeleted: removed,
      isHidden: c.status === 'hidden',
      author: null,
      bodyHtml: '',
      bodyText: '',
      counts: { reactions: 0, replies: (c.counts && c.counts.replies) || 0 },
      createdAt: c.createdAt,
      myReaction: null,
    };
  }

  const out = {
    _id: c._id,
    post: c.post,
    parent: c.parent,
    depth: c.depth,
    author: c.author && typeof c.author === 'object' && c.author._id
      ? { _id: c.author._id, name: c.author.name, photo: c.author.photo, batch: c.author.batch, profession: c.author.profession, memberId: c.author.memberId, role: maskRole(c.author.role) }
      : c.author,
    bodyHtml: c.bodyHtml,
    bodyText: c.bodyText,
    counts: {
      reactions: (c.counts && c.counts.reactions) || 0,
      replies: (c.counts && c.counts.replies) || 0,
    },
    reactionCounts: c.reactionCounts,
    editedAt: c.editedAt,
    createdAt: c.createdAt,
    myReaction,
  };
  if (isOwner || mod) {
    out.status = c.status;
    out.hiddenReason = c.hiddenReason;
  }
  return out;
};

// Attach viewer reactions to a serialized list. Viewer may be anonymous (public read).
const withReactions = async (docs, viewer) => {
  const reactMap = await getMyReactions('Comment', docs.map((d) => d._id), viewer && viewer._id);
  return docs.map((d) => serializeComment(d, viewer, reactMap[String(d._id)] || null));
};

// POST /api/feed/posts/:id/comments  { body, parent? }
exports.createComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post || post.status !== 'approved') throw ApiError.notFound('পোস্ট পাওয়া যায়নি');

  const bodyHtml = sanitizeRich(req.body.body || '');
  const bodyText = sanitizePlain(req.body.body || '');
  if (isEmptyContent(bodyHtml)) throw ApiError.badRequest('মন্তব্য খালি রাখা যাবে না');

  let depth = 0;
  let root = null;
  let parent = null;
  let ancestors = [];
  let parentComment = null;

  if (req.body.parent) {
    parentComment = await Comment.findById(req.body.parent);
    if (!parentComment || String(parentComment.post) !== String(post._id) || parentComment.status !== 'visible') {
      throw ApiError.badRequest('যে মন্তব্যে উত্তর দিচ্ছেন তা পাওয়া যায়নি');
    }
    // Enforce the depth cap so `ancestors` stays bounded and stored depth matches the UI.
    if (parentComment.depth >= MAX_DEPTH) {
      throw ApiError.badRequest('এই মন্তব্যে আর সরাসরি উত্তর দেওয়া যাবে না');
    }
    parent = parentComment._id;
    root = parentComment.root || parentComment._id;
    ancestors = [...parentComment.ancestors, parentComment._id];
    depth = Math.min(parentComment.depth + 1, MAX_DEPTH);
  }

  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    parent,
    root,
    ancestors,
    depth,
    bodyText,
    bodyHtml,
    status: 'visible',
  });

  // Atomic counters: total comments on the post; replies on the parent.
  await Post.findByIdAndUpdate(post._id, { $inc: { 'counts.comments': 1 } });
  if (parentComment) await Comment.findByIdAndUpdate(parentComment._id, { $inc: { 'counts.replies': 1 } });

  // Notifications: reply → parent author; top-level → post author.
  if (parentComment) {
    await notify({
      recipient: parentComment.author,
      actor: req.user._id,
      type: 'reply',
      entityType: 'Comment',
      entity: comment._id,
      post: post._id,
      messageBn: `${req.user.name} আপনার মন্তব্যে উত্তর দিয়েছেন`,
    });
  } else {
    await notify({
      recipient: post.author,
      actor: req.user._id,
      type: 'comment',
      entityType: 'Comment',
      entity: comment._id,
      post: post._id,
      messageBn: `${req.user.name} আপনার পোস্টে মন্তব্য করেছেন`,
    });
  }

  await comment.populate('author', AUTHOR_FIELDS);
  res.status(201).json({ success: true, data: serializeComment(comment, req.user) });
});

// GET /api/feed/posts/:id/comments — top-level comments, newest first.
exports.listComments = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('_id status');
  if (!post || post.status !== 'approved') throw ApiError.notFound('পোস্ট পাওয়া যায়নি');

  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const docs = await Comment.find({
    post: post._id,
    parent: null,
    ...visibilityFilter(req.user),
    ...cursorFilter(decoded, -1),
  })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  res.json({ success: true, data: { comments: await withReactions(items, req.user), nextCursor } });
});

// GET /api/feed/comments/:id/replies — replies of a comment, oldest first.
exports.listReplies = asyncHandler(async (req, res) => {
  const parent = await Comment.findById(req.params.id).select('_id post');
  if (!parent) throw ApiError.notFound('মন্তব্য পাওয়া যায়নি');
  // Only expose replies when the parent post is publicly approved (matches listComments).
  const post = await Post.findById(parent.post).select('status');
  if (!post || post.status !== 'approved') throw ApiError.notFound('মন্তব্য পাওয়া যায়নি');

  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const docs = await Comment.find({
    parent: parent._id,
    ...visibilityFilter(req.user),
    ...cursorFilter(decoded, 1),
  })
    .sort({ createdAt: 1, _id: 1 })
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  res.json({ success: true, data: { replies: await withReactions(items, req.user), nextCursor } });
});

// PATCH /api/feed/comments/:id — edit own comment.
exports.updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw ApiError.notFound('মন্তব্য পাওয়া যায়নি');
  if (String(comment.author) !== String(req.user._id)) throw ApiError.forbidden('এই মন্তব্য সম্পাদনার অনুমতি নেই');
  if (comment.status !== 'visible') throw ApiError.badRequest('এই মন্তব্য সম্পাদনা করা যাবে না');

  const bodyHtml = sanitizeRich(req.body.body || '');
  const bodyText = sanitizePlain(req.body.body || '');
  if (isEmptyContent(bodyHtml)) throw ApiError.badRequest('মন্তব্য খালি রাখা যাবে না');

  comment.bodyHtml = bodyHtml;
  comment.bodyText = bodyText;
  comment.editedAt = new Date();
  comment.editedBy = req.user._id;
  await comment.save();
  await comment.populate('author', AUTHOR_FIELDS);
  res.json({ success: true, data: serializeComment(comment, req.user) });
});

// DELETE /api/feed/comments/:id — soft-delete own comment.
exports.removeComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw ApiError.notFound('মন্তব্য পাওয়া যায়নি');
  if (String(comment.author) !== String(req.user._id)) throw ApiError.forbidden('এই মন্তব্য মোছার অনুমতি নেই');

  if (comment.status !== 'removed') {
    const wasCounted = comment.status === 'visible' || comment.status === 'hidden';
    comment.status = 'removed';
    comment.removedAt = new Date();
    comment.removedBy = req.user._id;
    await comment.save();
    if (wasCounted) {
      await Post.findByIdAndUpdate(comment.post, { $inc: { 'counts.comments': -1 } });
      if (comment.parent) await Comment.findByIdAndUpdate(comment.parent, { $inc: { 'counts.replies': -1 } });
    }
  }
  res.json({ success: true, message: 'মন্তব্য মুছে ফেলা হয়েছে' });
});
