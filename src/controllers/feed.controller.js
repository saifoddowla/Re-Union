const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Post } = require('../models');
const { sanitizeRich, sanitizePlain, isEmptyContent } = require('../utils/sanitizeContent');
const { decodeCursor, cursorFilter, buildPage } = require('../utils/cursor');
const { optimizeImage } = require('../utils/imageProcess');
const { getMyReactions } = require('../utils/reactionState');
const { maskRole } = require('../utils/publicRole');

// ── Constants ─────────────────────────────────────────────
const AUTHOR_FIELDS = 'name photo batch profession memberId role';
const MAX_IMAGES = 10;
const MAX_VIDEOS = 5;
const EXCERPT_LEN = 280;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;
const COMMUNITY_VISIBILITY = ['community', 'public'];

// ── Helpers ───────────────────────────────────────────────
const clampLimit = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return DEFAULT_LIMIT;
  return Math.min(Math.max(n, 1), MAX_LIMIT);
};

// Only accept uploads served from our own /uploads path.
const isOwnUpload = (u) => typeof u === 'string' && u.startsWith('/uploads/');

const normalizeMedia = (arr) =>
  (Array.isArray(arr) ? arr : [])
    .slice(0, MAX_IMAGES)
    .map((m) => {
      if (!m || !isOwnUpload(m.url)) return null;
      const item = { url: m.url, thumbUrl: isOwnUpload(m.thumbUrl) ? m.thumbUrl : '' };
      if (Number(m.width) > 0) item.width = Number(m.width);
      if (Number(m.height) > 0) item.height = Number(m.height);
      return item;
    })
    .filter(Boolean);

// Detect provider + embed id from a video URL (best-effort).
const parseVideoLink = (url) => {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/))([\w-]{11})/i);
  if (yt) return { url, provider: 'youtube', embedId: yt[1] };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return { url, provider: 'vimeo', embedId: vm[1] };
  if (/(?:facebook\.com|fb\.watch)\//i.test(url)) return { url, provider: 'facebook', embedId: '' };
  return { url, provider: 'other', embedId: '' };
};

const normalizeVideos = (arr) =>
  (Array.isArray(arr) ? arr : [])
    .slice(0, MAX_VIDEOS)
    .map((v) => {
      const url = typeof v === 'string' ? v : v && v.url;
      if (!url || typeof url !== 'string' || !/^https?:\/\//i.test(url.trim())) return null;
      return parseVideoLink(url.trim());
    })
    .filter(Boolean);

const publicAuthor = (a) => {
  if (!a || typeof a !== 'object') return null;
  return {
    _id: a._id,
    name: a.name,
    photo: a.photo,
    batch: a.batch,
    profession: a.profession,
    memberId: a.memberId,
    role: maskRole(a.role), // never reveal the hidden owner as a public author
  };
};

// Shape a post for API output. Moderation-only fields are exposed to the author
// (so they can see why a post is pending/rejected) and to moderators/admins.
const serializePost = (post, viewer) => {
  const p = typeof post.toObject === 'function' ? post.toObject() : post;
  const authorId = p.author && (p.author._id || p.author);
  const isOwner = viewer && authorId && String(authorId) === String(viewer._id);
  const isMod = viewer && ['moderator', 'admin', 'owner'].includes(viewer.role);

  const out = {
    _id: p._id,
    author: publicAuthor(p.author),
    bodyHtml: p.bodyHtml,
    bodyText: p.bodyText,
    excerpt: p.excerpt,
    media: p.media || [],
    videoLinks: p.videoLinks || [],
    visibility: p.visibility,
    isPinned: p.isPinned,
    pinnedAt: p.pinnedAt,
    reactionCounts: p.reactionCounts,
    counts: {
      reactions: (p.counts && p.counts.reactions) || 0,
      comments: (p.counts && p.counts.comments) || 0,
      uniqueViews: (p.counts && p.counts.uniqueViews) || 0,
    },
    publishedAt: p.publishedAt,
    editedAt: p.editedAt,
    createdAt: p.createdAt,
  };

  if (isOwner || isMod) {
    out.status = p.status;
    out.rejectionReason = p.rejectionReason;
    out.hiddenReason = p.hiddenReason;
    out.submittedAt = p.submittedAt;
    out.counts.reports = (p.counts && p.counts.reports) || 0;
  }
  return out;
};

// Compose sanitized content from a raw editor body. Returns null if truly empty.
const buildContent = (rawBody) => {
  const bodyHtml = sanitizeRich(rawBody || '');
  const bodyText = sanitizePlain(rawBody || '');
  return { bodyHtml, bodyText, excerpt: bodyText.slice(0, EXCERPT_LEN) };
};

// ── Controllers ───────────────────────────────────────────

// POST /api/feed/uploads — optimize (webp, strip EXIF) & return media descriptor.
exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('কোনো ছবি আপলোড করা হয়নি');
  const result = await optimizeImage(req.file.path);
  res.status(201).json({
    success: true,
    data: {
      url: `/uploads/${result.filename}`,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
    },
  });
});

// POST /api/feed/posts — create a post (draft or submitted for review).
exports.createPost = asyncHandler(async (req, res) => {
  const { body, media, videoLinks, visibility, draft } = req.body;

  const content = buildContent(body);
  const cleanMedia = normalizeMedia(media);
  const cleanVideos = normalizeVideos(videoLinks);

  if (isEmptyContent(content.bodyHtml) && cleanMedia.length === 0 && cleanVideos.length === 0) {
    throw ApiError.badRequest('পোস্টে কিছু লিখুন অথবা ছবি/ভিডিও যোগ করুন');
  }

  const isDraft = draft === true || draft === 'true';
  const post = await Post.create({
    author: req.user._id,
    bodyText: content.bodyText,
    bodyHtml: content.bodyHtml,
    excerpt: content.excerpt,
    media: cleanMedia,
    videoLinks: cleanVideos,
    visibility: visibility === 'public' ? 'public' : 'community',
    status: isDraft ? 'draft' : 'pending',
    submittedAt: isDraft ? undefined : new Date(),
  });

  await post.populate('author', AUTHOR_FIELDS);
  res.status(201).json({ success: true, data: serializePost(post, req.user) });
});

// GET /api/feed/posts — approved community feed (pinned first page), cursor-paginated.
exports.listFeed = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'publishedAt' ? decodedRaw : null;

  const base = { status: 'approved', visibility: { $in: COMMUNITY_VISIBILITY } };

  const docs = await Post.find({ ...base, isPinned: false, ...cursorFilter(decoded, -1) })
    .sort({ publishedAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'publishedAt');

  // Pinned posts only appear on the first page (no cursor).
  let pinned = [];
  if (!decoded) {
    pinned = await Post.find({ ...base, isPinned: true })
      .sort({ pinnedAt: -1, _id: -1 })
      .limit(10)
      .populate('author', AUTHOR_FIELDS)
      .lean();
  }

  const reactMap = await getMyReactions('Post', [...pinned, ...items].map((p) => p._id), req.user && req.user._id);
  const withMine = (p) => {
    const s = serializePost(p, req.user);
    s.myReaction = reactMap[String(p._id)] || null;
    return s;
  };

  res.json({
    success: true,
    data: {
      pinned: pinned.map(withMine),
      posts: items.map(withMine),
      nextCursor,
    },
  });
});

// GET /api/feed/posts/mine — the member's own posts (all statuses except removed).
exports.listMine = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const docs = await Post.find({
    author: req.user._id,
    status: { $ne: 'removed' },
    ...cursorFilter(decoded, -1),
  })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  const reactMap = await getMyReactions('Post', items.map((p) => p._id), req.user._id);
  const posts = items.map((p) => {
    const s = serializePost(p, req.user);
    s.myReaction = reactMap[String(p._id)] || null;
    return s;
  });
  res.json({ success: true, data: { posts, nextCursor } });
});

// GET /api/feed/posts/:id — a single post (approved to all; non-approved to owner/mods).
exports.getPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', AUTHOR_FIELDS);
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');

  // Viewer may be anonymous (public read); author may be null if admin-deleted.
  const authorId = post.author && (post.author._id || post.author);
  const isOwner = req.user && authorId && String(authorId) === String(req.user._id);
  const isMod = req.user && ['moderator', 'admin', 'owner'].includes(req.user.role);
  if (post.status !== 'approved' && !isOwner && !isMod) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');

  const data = serializePost(post, req.user);
  const reactMap = await getMyReactions('Post', [post._id], req.user && req.user._id);
  data.myReaction = reactMap[String(post._id)] || null;
  res.json({ success: true, data });
});

// PATCH /api/feed/posts/:id — edit own post; approved/rejected edits re-enter review.
exports.updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');
  // Author edits their own post; trusted staff (moderator/super-admin) may edit any post.
  const isOwner = String(post.author) === String(req.user._id);
  const isStaff = ['moderator', 'admin', 'owner'].includes(req.user.role);
  if (!isOwner && !isStaff) throw ApiError.forbidden('এই পোস্ট সম্পাদনার অনুমতি নেই');
  if (post.status === 'removed') throw ApiError.badRequest('মুছে ফেলা পোস্ট সম্পাদনা করা যায় না');

  const { body, media, videoLinks, visibility } = req.body;

  if (body !== undefined) {
    const content = buildContent(body);
    post.bodyText = content.bodyText;
    post.bodyHtml = content.bodyHtml;
    post.excerpt = content.excerpt;
  }
  if (media !== undefined) post.media = normalizeMedia(media);
  if (videoLinks !== undefined) post.videoLinks = normalizeVideos(videoLinks);
  if (visibility !== undefined) post.visibility = visibility === 'public' ? 'public' : 'community';

  if (isEmptyContent(post.bodyHtml) && post.media.length === 0 && post.videoLinks.length === 0) {
    throw ApiError.badRequest('পোস্টে কিছু লিখুন অথবা ছবি/ভিডিও যোগ করুন');
  }

  // A regular member's edit of an already-decided post re-enters the moderation
  // queue. Trusted staff (moderator/super-admin) edits keep the current status,
  // so fixing an approved post doesn't hide it from the feed.
  if (!isStaff && ['approved', 'rejected', 'hidden'].includes(post.status)) {
    post.status = 'pending';
    post.publishedAt = null;
    post.submittedAt = new Date();
    post.rejectionReason = '';
    post.hiddenReason = '';
  }
  post.editedAt = new Date();
  post.editedBy = req.user._id;

  await post.save();
  await post.populate('author', AUTHOR_FIELDS);
  res.json({ success: true, data: serializePost(post, req.user) });
});

// POST /api/feed/posts/:id/submit — move a draft into the review queue.
exports.submitPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');
  if (String(post.author) !== String(req.user._id)) throw ApiError.forbidden('এই পোস্ট জমা দেওয়ার অনুমতি নেই');
  if (post.status !== 'draft') throw ApiError.badRequest('শুধুমাত্র খসড়া পোস্ট জমা দেওয়া যায়');

  post.status = 'pending';
  post.submittedAt = new Date();
  await post.save();
  await post.populate('author', AUTHOR_FIELDS);
  res.json({ success: true, data: serializePost(post, req.user) });
});

// DELETE /api/feed/posts/:id — soft-delete own post.
exports.removePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw ApiError.notFound('পোস্ট পাওয়া যায়নি');
  if (String(post.author) !== String(req.user._id)) throw ApiError.forbidden('এই পোস্ট মোছার অনুমতি নেই');

  if (post.status !== 'removed') {
    post.status = 'removed';
    post.removedAt = new Date();
    post.removedBy = req.user._id;
    await post.save();
  }
  res.json({ success: true, message: 'পোস্ট মুছে ফেলা হয়েছে' });
});
