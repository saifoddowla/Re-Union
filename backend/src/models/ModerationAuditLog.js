const mongoose = require('mongoose');

// Immutable audit trail of every moderation action. action examples: approve, reject,
// hide, unhide, pin, unpin, edit, soft_delete, hard_delete, restore, hide_comment,
// remove_comment, resolve_report, dismiss_report.
const moderationAuditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetType: { type: String, enum: ['Post', 'Comment', 'Report'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
    reason: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipHash: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

moderationAuditLogSchema.index({ createdAt: -1 });
moderationAuditLogSchema.index({ target: 1 });
moderationAuditLogSchema.index({ actor: 1 });

module.exports = mongoose.model('ModerationAuditLog', moderationAuditLogSchema);
