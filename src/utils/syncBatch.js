const { Batch, User } = require('../models');

// Ensures a Batch document exists for the given SSC year and that its
// registeredMembers cache matches the LIVE number of members in that batch.
// Called whenever a member is added to / removed from a batch (registration
// approval, admin-created member, member deletion) so the batch directory and
// every batch-wise analytic is driven straight from real member data.
// No-op for a falsy/invalid year.
async function syncBatch(year) {
  const y = Number(year);
  if (!y) return null;
  const registeredMembers = await User.countDocuments({ batch: y, role: { $ne: 'admin' } });
  return Batch.findOneAndUpdate(
    { year: y },
    { $set: { registeredMembers }, $setOnInsert: { year: y } },
    { upsert: true, new: true }
  );
}

module.exports = { syncBatch };
