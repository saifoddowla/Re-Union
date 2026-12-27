const rateLimit = require('express-rate-limit');
const ApiError = require('../utils/ApiError');

// Per-action rate limits for the feed module. These are tighter than the global
// limiter and keyed per-user (falling back to IP for anonymous/optional-auth reads),
// so one abusive account can't spam posts/comments/reactions/reports.

const MINUTE = 60 * 1000;

// Key by authenticated user id when present, else by IP.
const keyByUser = (req) => (req.user ? `u:${req.user._id}` : `ip:${req.ip}`);

const makeLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    keyGenerator: keyByUser,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, message)),
  });

// Content creation — the most abuse-prone actions.
const createPostLimiter = makeLimiter({
  windowMs: 10 * MINUTE,
  max: 8,
  message: 'অনেকবার পোস্ট করা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন',
});

const commentLimiter = makeLimiter({
  windowMs: 5 * MINUTE,
  max: 30,
  message: 'অনেকবার মন্তব্য করা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন',
});

const reactionLimiter = makeLimiter({
  windowMs: MINUTE,
  max: 60,
  message: 'একটু ধীরে — কিছুক্ষণ পর আবার চেষ্টা করুন',
});

const reportLimiter = makeLimiter({
  windowMs: 10 * MINUTE,
  max: 10,
  message: 'অনেকবার রিপোর্ট করা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন',
});

module.exports = { createPostLimiter, commentLimiter, reactionLimiter, reportLimiter, makeLimiter };
