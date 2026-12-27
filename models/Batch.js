const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema(
  {
    year: { type: Number, required: true, unique: true, index: true }, // e.g. 1995 (SSC year)
    representative: {
      name: { type: String, default: '' },
      mobile: { type: String, default: '' },
    },
    totalMembers: { type: Number, default: 0 }, // estimated alumni in this batch
    registeredMembers: { type: Number, default: 0 }, // confirmed registrations
    attendance: { type: Number, default: 0 }, // expected/confirmed attendance
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

// progress % = registered / total
batchSchema.virtual('progress').get(function progress() {
  if (!this.totalMembers) return 0;
  return Math.round((this.registeredMembers / this.totalMembers) * 100);
});

batchSchema.set('toJSON', { virtuals: true });
batchSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Batch', batchSchema);
