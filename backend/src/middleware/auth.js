const { verifyAccessToken } = require('../utils/token');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

// Requires a valid Bearer access token. Attaches req.user.
const protect = asyncHandler(async (req, res, next) => {
  let token;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) token = header.split(' ')[1];

  if (!token) throw ApiError.unauthorized('লগইন প্রয়োজন');

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized('সেশনের মেয়াদ শেষ — আবার লগইন করুন');
  }

  const user = await User.findById(decoded.sub).select('-password');
  if (!user || user.status === 'blocked') throw ApiError.unauthorized('অ্যাকাউন্ট সক্রিয় নয়');

  req.user = user;
  next();
});

// Optional auth — attaches req.user if a valid token exists, else continues anonymously.
const optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const decoded = verifyAccessToken(header.split(' ')[1]);
      req.user = await User.findById(decoded.sub).select('-password');
    } catch (_) {
      /* ignore invalid token for optional routes */
    }
  }
  next();
});

// For SSE / EventSource, which cannot set an Authorization header. Accepts the
// access token from the Authorization header OR a ?token= query param.
const protectSse = asyncHandler(async (req, res, next) => {
  let token;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) token = header.split(' ')[1];
  if (!token && req.query.token) token = String(req.query.token);
  if (!token) throw ApiError.unauthorized('লগইন প্রয়োজন');

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized('সেশনের মেয়াদ শেষ — আবার লগইন করুন');
  }

  const user = await User.findById(decoded.sub).select('-password');
  if (!user || user.status === 'blocked') throw ApiError.unauthorized('অ্যাকাউন্ট সক্রিয় নয়');

  req.user = user;
  next();
});

module.exports = { protect, optionalAuth, protectSse };
