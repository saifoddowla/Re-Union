const mongoose = require('mongoose');

const qrPassSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    memberId: { type: String, required: true },
    code: { type: String, required: true, unique: true }, // secret verification code
    qrDataUrl: { type: String, default: '' }, // base64 PNG data URL
    issuedAt: { type: Date, default: Date.now },
    used: { type: Boolean, default: false }, // scanned at the gate on event day
    usedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('QrPass', qrPassSchema);
