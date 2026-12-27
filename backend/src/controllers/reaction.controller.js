const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Post, Comment, Reaction } = require('../models');
const { decodeCursor, cursorFilter, buildPage } = require('../utils/cursor');
const { notify } = require('../utils/notify');

const REACTION_TYPES = ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'];
const MODELS = { Post, Comment };
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const clampLimit = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return DEFAULT_LIMIT;
  return Math.min(Math.max(n, 1), MAX_LIMIT);
};

// A target can receive reactions only while it is publicly visible.
const isReactable = (target, targetType) =>
  targetType === 'Post' ? target.status === 'approved' : target.status === 'visible';

// Notification wiring differs per target type.
const notifyAuthor = (target, targetType, actor) => {
  if (targetType === 'Post') {
    return notify({
      recipient: target.author,
      actor: actor._id,
      type: 'reaction_post',
      entityType: 'Post',
      entity: target._id,
      post: target._id,
      messageBn: `${actor.name} আপনার পোস্টে প্রতিক্রিয়া জানিয়েছেন`,
    });
  }
  return notify({
    recipient: target.author,
    actor: actor._id,
    type: 'reaction_comment',
    entityType: 'Comment',
    entity: target._id,
    post: target.post,
    messageBn: `${actor.name} আপনার মন্তব্যে প্রতিক্রিয়া জানিয়েছেন`,
  });
};

// PUT /api/feed/:target(posts|comments)/:id/reaction  { type }
// Set/switch the current user's reaction. Idempotent for the same type.
exports.react = asyncHandler(async (req, res) => {
  const { targetType } = req; // set by route wrapper
  const { type } = req.body;
  if (!REACTION_TYPES.includes(type)) throw ApiError.badRequest('প্রতিক্রিয়ার ধরন সঠিক নয়');

  const Model = MODELS[targetType];
  const target = await Model.findById(req.params.id);
  if (!target) throw ApiError.notFound('খুঁজে পাওয়া যায়নি');
  if (!isReactable(target, targetType)) throw ApiError.badRequest('এখানে প্রতিক্রিয়া জানানো যাবে না');
  // A comment is only reactable while its parent post is approved.
  if (targetType === 'Comment') {
    const post = await Post.findById(target.post).select('status');
    if (!post || post.status !== 'approved') throw ApiError.badRequest('এখানে প্রতিক্রিয়া জানানো যাবে না');
  }

  // Atomically read-then-write the reaction; `prev` is the pre-update state.
  const prev = await Reaction.findOneAndUpdate(
    { targetType, target: target._id, user: req.user._id },
    { $set: { type, status: 'active' }, $setOnInsert: { targetType, target: target._id, user: req.user._id } },
    { upsert: true, new: false }
  );

  let inc = null;
  let isNew = false;
  if (!prev || prev.status === 'removed') {
    inc = { [`reactionCounts.${type}`]: 1, 'counts.reactions': 1 };
    isNew = true;
  } else if (prev.type !== type) {
    inc = { [`reactionCounts.${prev.type}`]: -1, [`reactionCounts.${type}`]: 1 };
  }

  let updated = target;
  if (inc) updated = await Model.findByIdAndUpdate(target._id, { $inc: inc }, { new: true });

  if (isNew && String(target.author) !== String(req.user._id)) {
    await notifyAuthor(target, targetType, req.user);
  }

  res.json({
    success: true,
    data: {
      targetType,
      targetId: target._id,
      myReaction: type,
      counts: { reactions: updated.counts.reactions },
      reactionCounts: updated.reactionCounts,
    },
  });
});

// DELETE /api/feed/:target/:id/reaction — remove the current user's reaction.
exports.unreact = asyncHandler(async (req, res) => {
  const { targetType } = req;
  const Model = MODELS[targetType];

  const prev = await Reaction.findOneAndUpdate(
    { targetType, target: req.params.id, user: req.user._id, status: 'active' },
    { $set: { status: 'removed' } },
    { new: false }
  );

  let updated = await Model.findById(req.params.id);
  if (!updated) throw ApiError.notFound('খুঁজে পাওয়া যায়নি');

  if (prev) {
    updated = await Model.findByIdAndUpdate(
      req.params.id,
      { $inc: { [`reactionCounts.${prev.type}`]: -1, 'counts.reactions': -1 } },
      { new: true }
    );
  }

  res.json({
    success: true,
    data: {
      targetType,
      targetId: updated._id,
      myReaction: null,
      counts: { reactions: updated.counts.reactions },
      reactionCounts: updated.reactionCounts,
    },
  });
});

// GET /api/feed/:target/:id/reactions?type= — who reacted (paginated).
exports.listReactors = asyncHandler(async (req, res) => {
  const { targetType } = req;

  // Only expose reactor identities on publicly-visible targets.
  const Model = MODELS[targetType];
  const target = await Model.findById(req.params.id).select('status post');
  if (!target) throw ApiError.notFound('খুঁজে পাওয়া যায়নি');
  if (targetType === 'Post') {
    if (target.status !== 'approved') throw ApiError.notFound('খুঁজে পাওয়া যায়নি');
  } else {
    if (target.status !== 'visible') throw ApiError.notFound('খুঁজে পাওয়া যায়নি');
    const post = await Post.findById(target.post).select('status');
    if (!post || post.status !== 'approved') throw ApiError.notFound('খুঁজে পাওয়া যায়নি');
  }

  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const filter = { targetType, target: req.params.id, status: 'active', ...cursorFilter(decoded, -1) };
  if (REACTION_TYPES.includes(req.query.type)) filter.type = req.query.type;

  const docs = await Reaction.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('user', 'name photo batch memberId')
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  res.json({
    success: true,
    data: {
      reactors: items.map((r) => ({ user: r.user, type: r.type, at: r.createdAt })),
      nextCursor,
    },
  });
});

exports.REACTION_TYPES = REACTION_TYPES;
