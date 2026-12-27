const crypto = require('crypto');
const ModerationAuditLog = require('../models/ModerationAuditLog');
const logger = require('../config/logger');

// One-way hash of an IP so the audit trail is useful for abuse investigation
// without storing raw PII. Salted with the JWT secret (already a deployment secret).
const hashIp = (ip) => {
  if (!ip) return '';
  const salt = process.env.JWT_ACCESS_SECRET || 'biahs';
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
};

// Append an immutable moderation audit entry. Best-effort: logging a moderation
// action must never break the action itself, so failures are swallowed + logged.
//
//   logAction({ actor, action, targetType, target, reason, metadata, req })
//
// Pass `req` to auto-derive the hashed IP, or pass `ipHash` directly.
const logAction = async ({ actor, action, targetType, target, reason = '', metadata = {}, req, ipHash }) => {
  try {
    if (!actor || !action || !targetType || !target) return null;
    const resolvedIpHash = ipHash || (req ? hashIp(req.ip) : '');
    return await ModerationAuditLog.create({
      actor,
      action,
      targetType,
      target,
      reason,
      metadata,
      ipHash: resolvedIpHash,
    });
  } catch (err) {
    logger.error(`audit logAction failed (${action}): ${err.message}`);
    return null;
  }
};

module.exports = { logAction, hashIp };
