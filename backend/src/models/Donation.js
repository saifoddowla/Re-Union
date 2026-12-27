const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donorName: { type: String, required: true, trim: true },
    batch: { type: Number },
    amount: { type: Number, required: true, min: 0 },
    message: { type: String, default: '' },
    isPublic: { type: Boolean, default: true }, // show on public leaderboard
    date: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donation', donationSchema);
