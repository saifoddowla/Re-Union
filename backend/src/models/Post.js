const mongoose = require('mongoose');

// Reaction types shared across Post & Comment.
const REACTION_TYPES = ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'];

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    thumbUrl: { type: String, default: '' },
    width: { type: Number },
    height: { type: Number },
  },
  { _id: false }
);

const videoLinkSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    provider: { type: String, enum: ['youtube', 'vimeo', 'facebook', 'other'], default: 'other' },
    embedId: { type: String, default: '' },
  },
  { _id: false }
);

const reactionCounts = () =>
  REACTION_TYPES.reduce((acc, t) => ({ ...acc, [t]: { type: Number, default: 0 } }), {});

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // indexed via compound {author,createdAt}
    // Not required at the schema level: a post may be media/video-only. The
    // controller enforces "must have text OR media OR video".
    bodyText: { type: String, default: '', trim: true, maxlength: 20000 },
    bodyHtml: { type: String, default: '' }, // server-sanitized HTML (Step 2)
    excerpt: { type: String, default: '' },
    media: { type: [mediaSchema], default: [] },
    videoLinks: { type: [videoLinkSchema], default: [] },

    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'hidden', 'removed'],
      default: 'pending',
      index: true,
    },
    visibility: { type: String, enum: ['community', 'public'], default: 'community' },

    isPinned: { type: Boolean, default: false },
    pinnedAt: Date,
    pinnedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    publishedAt: { type: Date, default: null },
    editedAt: Date,
    editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    removedAt: Date,
    removedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Moderation details
    submittedAt: Date,
    reviewedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: { type: String, default: '' },
    hiddenReason: { type: String, default: '' },
    lastModerationAction: { type: String, default: '' },

    // Denormalized counters (updated via atomic $inc)
    counts: {
      reactions: { type: Number, default: 0 },
      comments: { type: Number, default: 0 },
      uniqueViews: { type: Number, default: 0 },
      reports: { type: Number, default: 0 },
    },
    reactionCounts: reactionCounts(),

    rankingScore: { type: Number, default: 0 },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Feed cursor: approved posts, pinned first, newest first (tie-break on _id)
postSchema.index({ status: 1, isPinned: -1, publishedAt: -1, _id: -1 });
// A user's own / profile posts
postSchema.index({ author: 1, createdAt: -1 });
// Moderation queue (oldest pending first)
postSchema.index({ status: 1, submittedAt: 1 });
// Most-reported for admin triage
postSchema.index({ status: 1, 'counts.reports': -1 });
// Admin full-text search
postSchema.index({ bodyText: 'text' });

postSchema.statics.REACTION_TYPES = REACTION_TYPES;

module.exports = mongoose.model('Post', postSchema);
