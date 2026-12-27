const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    type: { type: String, enum: ['image', 'video'], default: 'image' },
    url: { type: String, required: true }, // image path or YouTube/video URL
    thumbnail: { type: String, default: '' },
    category: {
      type: String,
      enum: ['old', 'school', 'preparation', 'day'],
      default: 'old',
      index: true,
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gallery', gallerySchema);
