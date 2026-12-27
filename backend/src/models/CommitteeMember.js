const mongoose = require('mongoose');

const committeeMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: 'সদস্য' }, // উপদেষ্টা / আহ্বায়ক / সদস্য সচিব / সদস্য
    designation: { type: String, default: '' }, // professional title
    phone: { type: String, default: '' }, // shown on the contact page when set
    photo: { type: String, default: '' },
    batch: { type: Number },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CommitteeMember', committeeMemberSchema);
