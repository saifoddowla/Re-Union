const mongoose = require('mongoose');

// A featured YouTube video shown on the gallery page (up to 3). Managed from the
// admin AND moderator panels — add / edit / delete.
const videoSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    youtubeUrl: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Video', videoSchema);
