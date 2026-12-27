const mongoose = require('mongoose');

// Unique authenticated viewers of a post ("who viewed"). Deduped by {post, viewer}.
const postViewSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    viewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
    viewCount: { type: Number, default: 1 },
    source: { type: String, enum: ['feed', 'post_page', 'profile', 'share', 'admin'], default: 'feed' },
    ipHash: { type: String, default: '' }, // hashed, never exposed
    uaHash: { type: String, default: '' },
  },
  { timestamps: true }
);

postViewSchema.index({ post: 1, viewer: 1 }, { unique: true });
postViewSchema.index({ post: 1, lastSeenAt: -1 });

module.exports = mongoose.model('PostView', postViewSchema);
