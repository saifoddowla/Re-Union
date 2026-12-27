const mongoose = require('mongoose');

// In-app notification. type examples: post_submitted, post_approved, post_rejected,
// post_hidden, comment, reply, reaction_post, reaction_comment, report.
const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, required: true },
    entityType: { type: String, enum: ['Post', 'Comment', 'Report'], default: 'Post' },
    entity: { type: mongoose.Schema.Types.ObjectId, refPath: 'entityType' },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
    messageBn: { type: String, required: true },
    messageEn: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    readAt: Date,
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
