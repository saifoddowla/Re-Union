const mongoose = require('mongoose');

// A leadership message / বাণী card shown on the homepage — headmaster, president
// (সভাপতি), vice-president (সহ সভাপতি), teachers, etc. Fully dynamic: managed
// from BOTH the admin AND moderator panels (add / edit / delete, any number).
const leaderMessageSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    designation: { type: String, default: '', trim: true }, // e.g. প্রধান শিক্ষক / সভাপতি / সহ সভাপতি
    message: { type: String, default: '' },
    photo: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LeaderMessage', leaderMessageSchema);
