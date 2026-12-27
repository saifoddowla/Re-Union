const ApiError = require('../utils/ApiError');

// Role hierarchy — higher number = more privilege.
// `owner` (the hidden super-admin) sits above admin and passes every guard.
const RANK = { member: 1, moderator: 2, admin: 3, owner: 4 };

// Restrict a route to one or more explicit roles.
//   authorize('admin')            -> admin only
//   authorize('moderator','admin')-> moderator or admin
// The owner always passes (god-mode oversight over every route).
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role === 'owner') return next();
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden('এই কাজটি করার অনুমতি আপনার নেই'));
  }
  next();
};

// Restrict by minimum rank (e.g. atLeast('moderator') allows moderator + admin).
// The owner outranks everyone, so it always passes.
const atLeast = (role) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if ((RANK[req.user.role] || 0) < RANK[role]) {
    return next(ApiError.forbidden('এই কাজটি করার অনুমতি আপনার নেই'));
  }
  next();
};

// Restrict a route to the hidden owner only (secret oversight surfaces).
const ownerOnly = (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  // 404 (not 403) so the route's very existence stays invisible to non-owners.
  if (req.user.role !== 'owner') return next(ApiError.notFound());
  next();
};

module.exports = { authorize, atLeast, ownerOnly, RANK };
