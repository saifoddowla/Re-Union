const mongoose = require('mongoose');

// One reaction per user per target (Post or Comment). Source of truth for counts.
const reactionSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ['Post', 'Comment'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'], required: true },
    status: { type: String, enum: ['active', 'removed'], default: 'active' },
  },
  { timestamps: true }
);

reactionSchema.index({ targetType: 1, target: 1, user: 1 }, { unique: true });
reactionSchema.index({ target: 1, type: 1 });
// Supports the "who reacted" list: keyset filter + createdAt/_id sort, index-covered.
reactionSchema.index({ target: 1, targetType: 1, status: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model('Reaction', reactionSchema);
