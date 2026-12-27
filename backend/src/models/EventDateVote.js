const mongoose = require('mongoose');

// OPEN one-vote-per-person poll, keyed by mobile. ANYONE may cast a single vote —
// no registration, no membership required — supplying their নাম / ফোন / ব্যাচ সাল.
// Either `choice` (one of the admin's eventDateOptions) OR `suggestedDate` (the
// person's own proposal) is set — never both. A vote is cast ONCE and cannot be
// changed (enforced in the controller + the unique mobile index): one phone → one vote.
const eventDateVoteSchema = new mongoose.Schema(
  {
    mobile: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: '' },
    batch: { type: Number, default: null, index: true }, // SSC/graduation year the voter gave
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // linked if a member account exists
    choice: { type: String, trim: true, default: '' },
    suggestedDate: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EventDateVote', eventDateVoteSchema);
