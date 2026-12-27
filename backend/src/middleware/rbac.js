const ApiError = require('../utils/ApiError');

// Role hierarchy — higher number = more privilege.
const RANK = { member: 1, moderator: 2, admin: 3 };

// Restrict a route to one or more explicit roles.
//   authorize('admin')            -> admin only
//   authorize('moderator','admin')-> moderator or admin
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden('এই কাজটি করার অনুমতি আপনার নেই'));
  }
  next();
};

// Restrict by minimum rank (e.g. atLeast('moderator') allows moderator + admin).
const atLeast = (role) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if ((RANK[req.user.role] || 0) < RANK[role]) {
    return next(ApiError.forbidden('এই কাজটি করার অনুমতি আপনার নেই'));
  }
  next();
};

module.exports = { authorize, atLeast, RANK };
