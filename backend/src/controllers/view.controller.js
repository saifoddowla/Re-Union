const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Post, PostView } = require('../models');
const { decodeCursor, cursorFilter, buildPage } = require('../utils/cursor');
const { hashIp } = require('../utils/audit');

const SOURCES = ['feed', 'post_page', 'profile', 'share', 'admin'];
const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 100;

const clampLimit = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return DEFAULT_LIMIT;
  return Math.min(Math.max(n, 1), MAX_LIMIT);
};

// POST /api/feed/posts/:id/view — record a unique authenticated view.
// The author's own views never count toward uniqueViews or the viewers list.
exports.recordView = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('_id status author');
  if (!post || post.status !== 'approved') throw ApiError.notFound('পোস্ট পাওয়া যায়নি');

  if (String(post.author) === String(req.user._id)) {
    return res.json({ success: true, data: { counted: false, self: true } });
  }

  const source = SOURCES.includes(req.body.source) ? req.body.source : 'feed';
  const now = new Date();

  // Upsert the (post, viewer) row; `prev` is null only on first-ever view.
  const prev = await PostView.findOneAndUpdate(
    { post: post._id, viewer: req.user._id },
    {
      $set: { lastSeenAt: now, source, ipHash: hashIp(req.ip), uaHash: hashIp(req.headers['user-agent']) },
      $inc: { viewCount: 1 },
      $setOnInsert: { firstSeenAt: now },
    },
    { upsert: true, new: false, setDefaultsOnInsert: false }
  );

  let uniqueViews;
  if (!prev) {
    const updated = await Post.findByIdAndUpdate(post._id, { $inc: { 'counts.uniqueViews': 1 } }, { new: true }).select('counts');
    uniqueViews = updated.counts.uniqueViews;
  }

  res.json({ success: true, data: { counted: !prev, uniqueViews } });
});

// GET /api/feed/posts/:id/viewers — who viewed (post author + moderators only).
exports.listViewers = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('_id author status counts');
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');

  const isOwner = String(post.author) === String(req.user._id);
  const isMod = ['moderator', 'admin', 'owner'].includes(req.user.role);
  if (!isOwner && !isMod) throw ApiError.forbidden('কে দেখেছে তা শুধু পোস্টদাতা দেখতে পারেন');

  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'lastSeenAt' ? decodedRaw : null;

  const docs = await PostView.find({ post: post._id, ...cursorFilter(decoded, -1) })
    .sort({ lastSeenAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('viewer', 'name photo batch profession memberId')
    .select('viewer firstSeenAt lastSeenAt viewCount') // never ipHash/uaHash
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'lastSeenAt');
  res.json({
    success: true,
    data: {
      total: post.counts.uniqueViews,
      viewers: items.map((v) => ({ user: v.viewer, firstSeenAt: v.firstSeenAt, lastSeenAt: v.lastSeenAt, viewCount: v.viewCount })),
      nextCursor,
    },
  });
});
