const mongoose = require('mongoose');

// SMS update subscribers — alumni who opt in to receive event updates by SMS.
const subscriberSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, unique: true, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscriber', subscriberSchema);
