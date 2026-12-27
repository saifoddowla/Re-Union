const mongoose = require('mongoose');

const eventTimelineSchema = new mongoose.Schema(
  {
    title: { type: String, required: true }, // রেজিস্ট্রেশন শুরু
    label: { type: String, default: '' }, // মে ২০২৬ / জুলাই ১৯
    description: { type: String, default: '' },
    status: { type: String, enum: ['done', 'active', 'upcoming'], default: 'upcoming' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EventTimeline', eventTimelineSchema);
