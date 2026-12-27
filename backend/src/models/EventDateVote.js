const mongoose = require('mongoose');

// One vote per REGISTRANT (keyed by mobile), cast right after registration or
// from the member dashboard. Either `choice` (one of the admin's eventDateOptions)
// OR `suggestedDate` (the person's own proposal) is set — never both.
// A vote is cast ONCE and cannot be changed (enforced in the controller +
// the unique mobile index).
const eventDateVoteSchema = new mongoose.Schema(
  {
    mobile: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // linked if a member account exists
    choice: { type: String, trim: true, default: '' },
    suggestedDate: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EventDateVote', eventDateVoteSchema);
