const mongoose = require('mongoose');

// A user's report against a Post or Comment. One report per user per target.
const reportSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ['Post', 'Comment'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: {
      type: String,
      enum: ['spam', 'harassment', 'hate', 'violence', 'nudity', 'misinformation', 'personal_info', 'other'],
      required: true,
    },
    details: { type: String, default: '', maxlength: 2000 },
    status: { type: String, enum: ['open', 'reviewing', 'resolved', 'dismissed'], default: 'open', index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    resolutionNote: { type: String, default: '' },
  },
  { timestamps: true }
);

reportSchema.index({ targetType: 1, target: 1, reporter: 1 }, { unique: true });
reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
