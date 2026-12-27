const mongoose = require('mongoose');

const sponsorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tier: {
      type: String,
      enum: ['platinum', 'gold', 'silver', 'community'],
      default: 'silver',
      index: true,
    },
    logo: { type: String, default: '' },
    description: { type: String, default: '' },
    website: { type: String, default: '' },
    amount: { type: Number, default: 0 }, // contribution (income)
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Sponsor', sponsorSchema);
