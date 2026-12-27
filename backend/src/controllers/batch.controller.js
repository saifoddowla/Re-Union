const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Batch, User } = require('../models');

// Live member counts per batch year, straight from real members (source of truth).
async function liveCounts() {
  const agg = await User.aggregate([
    { $match: { role: { $nin: ['admin', 'owner'] }, batch: { $ne: null } } },
    { $group: { _id: '$batch', c: { $sum: 1 } } },
  ]);
  return new Map(agg.map((x) => [x._id, x.c]));
}

const withLive = (b, count) => ({
  ...b,
  registeredMembers: count,
  progress: b.totalMembers ? Math.round((count / b.totalMembers) * 100) : 0,
});

// GET /api/batches  (public) — directory list, counts computed from real members
exports.list = asyncHandler(async (req, res) => {
  const [batches, live] = await Promise.all([Batch.find().sort({ year: 1 }).lean(), liveCounts()]);
  const data = batches.map((b) => withLive(b, live.get(b.year) ?? 0));
  res.json({ success: true, data });
});

// GET /api/batches/:year  (public) — batch detail + registered members
exports.getByYear = asyncHandler(async (req, res) => {
  const year = Number(req.params.year);
  const members = await User.find({ batch: year, role: { $nin: ['admin', 'owner'] } })
    .select('name memberId profession photo paymentStatus')
    .sort({ name: 1 });
  let batch = await Batch.findOne({ year }).lean();
  if (!batch) {
    if (!members.length) throw ApiError.notFound('ব্যাচ খুঁজে পাওয়া যায়নি');
    // Members exist but the batch doc hasn't been created yet — show a minimal one.
    batch = { _id: `y${year}`, year, representative: { name: '', mobile: '' }, totalMembers: 0, attendance: 0, note: '' };
  }
  res.json({ success: true, data: { batch: withLive(batch, members.length), members } });
});

// GET /api/batches/search?q=  (public) — search members by name/mobile/batch
exports.searchMembers = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ success: true, data: [] });
  const filter = {
    role: { $nin: ['admin', 'owner'] },
    $or: [{ name: new RegExp(q, 'i') }, { mobile: new RegExp(q, 'i') }],
  };
  if (/^\d{4}$/.test(q)) filter.$or.push({ batch: Number(q) });
  const members = await User.find(filter).select('name memberId batch profession photo').limit(50);
  res.json({ success: true, data: members });
});

// POST /api/batches  (admin)
exports.create = asyncHandler(async (req, res) => {
  const batch = await Batch.create(req.body);
  res.status(201).json({ success: true, data: batch });
});

// PUT /api/batches/:id  (admin)
exports.update = asyncHandler(async (req, res) => {
  const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!batch) throw ApiError.notFound();
  res.json({ success: true, data: batch });
});

// DELETE /api/batches/:id  (admin)
exports.remove = asyncHandler(async (req, res) => {
  const batch = await Batch.findByIdAndDelete(req.params.id);
  if (!batch) throw ApiError.notFound();
  res.json({ success: true, message: 'ব্যাচ মুছে ফেলা হয়েছে' });
});
