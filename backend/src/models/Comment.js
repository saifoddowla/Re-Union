const mongoose = require('mongoose');

const REACTION_TYPES = ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'];
const reactionCounts = () =>
  REACTION_TYPES.reduce((acc, t) => ({ ...acc, [t]: { type: Number, default: 0 } }), {});

const commentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    // Threading — depth capped at 3 to avoid infinite nesting.
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
    root: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
    ancestors: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }], default: [] },
    depth: { type: Number, default: 0, min: 0, max: 3 },

    bodyText: { type: String, required: true, trim: true, maxlength: 5000 },
    bodyHtml: { type: String, default: '' },

    status: { type: String, enum: ['visible', 'hidden', 'removed'], default: 'visible', index: true },
    hiddenReason: { type: String, default: '' },
    editedAt: Date,
    editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    removedAt: Date,
    removedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    counts: {
      reactions: { type: Number, default: 0 },
      replies: { type: Number, default: 0 },
      reports: { type: Number, default: 0 },
    },
    reactionCounts: reactionCounts(),
  },
  { timestamps: true }
);

// Top-level comments of a post + replies of a parent
commentSchema.index({ post: 1, parent: 1, createdAt: 1 });
commentSchema.index({ parent: 1, createdAt: 1 });
// author already indexed via field-level `index: true`

module.exports = mongoose.model('Comment', commentSchema);
