const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Notification } = require('../models');
const { decodeCursor, cursorFilter, buildPage } = require('../utils/cursor');
const sseHub = require('../utils/sseHub');

const HEARTBEAT_MS = 25000;

const ACTOR_FIELDS = 'name photo batch memberId role';
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const clampLimit = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return DEFAULT_LIMIT;
  return Math.min(Math.max(n, 1), MAX_LIMIT);
};

// GET /api/feed/notifications?filter=all|unread — newest first, cursor-paginated.
exports.list = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const decodedRaw = decodeCursor(req.query.cursor);
  const decoded = decodedRaw && decodedRaw.field === 'createdAt' ? decodedRaw : null;

  const filter = { recipient: req.user._id, ...cursorFilter(decoded, -1) };
  if (req.query.filter === 'unread') filter.isRead = false;

  const docs = await Notification.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('actor', ACTOR_FIELDS)
    .lean();

  const { items, nextCursor } = buildPage(docs, limit, 'createdAt');
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  res.json({ success: true, data: { notifications: items, unreadCount, nextCursor } });
});

// GET /api/feed/notifications/stream — Server-Sent Events real-time push.
// Auth via ?token= (EventSource can't set headers). Falls back gracefully:
// clients that can't/​won't use SSE simply keep polling the endpoints above.
exports.stream = asyncHandler(async (req, res) => {
  // Query BEFORE flushing headers, so a DB error is still handled as a normal
  // response (avoids ERR_HTTP_HEADERS_SENT after the stream has started).
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  res.set({
    'Content-Type': 'text/event-stream; charset=utf-8',
    // no-transform makes compression() skip this response (SSE must not be buffered/gzipped)
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    // tells Nginx not to buffer this response
    'X-Accel-Buffering': 'no',
  });
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  res.write(`retry: 5000\n`);
  res.write(`event: ready\ndata: ${JSON.stringify({ unreadCount })}\n\n`);

  const removeClient = sseHub.addClient(req.user._id, res);
  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch (_) {
      /* socket closed; cleanup happens on 'close' */
    }
  }, HEARTBEAT_MS);

  req.on('close', () => {
    clearInterval(heartbeat);
    removeClient();
  });
});

// GET /api/feed/notifications/unread-count — lightweight badge poll.
exports.unreadCount = asyncHandler(async (req, res) => {
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ success: true, data: { unreadCount } });
});

// POST /api/feed/notifications/:id/read — mark one as read.
exports.markRead = asyncHandler(async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true }
  );
  if (!notif) throw ApiError.notFound('নোটিফিকেশন পাওয়া যায়নি');
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ success: true, data: { notification: notif, unreadCount } });
});

// POST /api/feed/notifications/read-all — mark everything read.
exports.markAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
  res.json({ success: true, data: { updated: result.modifiedCount || 0, unreadCount: 0 } });
});

// DELETE /api/feed/notifications/:id — remove one from the list.
exports.remove = asyncHandler(async (req, res) => {
  const result = await Notification.deleteOne({ _id: req.params.id, recipient: req.user._id });
  if (!result.deletedCount) throw ApiError.notFound('নোটিফিকেশন পাওয়া যায়নি');
  res.json({ success: true, message: 'নোটিফিকেশন মুছে ফেলা হয়েছে' });
});
