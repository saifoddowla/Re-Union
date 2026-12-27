const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    category: {
      type: String,
      enum: ['general', 'emergency', 'update', 'meeting'],
      default: 'general',
      index: true,
    },
    audience: { type: String, enum: ['public', 'member'], default: 'public', index: true },
    authorName: { type: String, default: '' }, // e.g. সাধারণ সম্পাদক
    attachment: { type: String, default: '' }, // PDF link for meeting minutes
    isPublished: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notice', noticeSchema);
