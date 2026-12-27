const crypto = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { User, QrPass, Registration } = require('../models');
const { generateQrDataUrl, makeMemberId } = require('../utils/qr');
const { syncBatch } = require('../utils/syncBatch');

// GET /api/users  (admin) — filterable member list
exports.list = asyncHandler(async (req, res) => {
  const { role, batch, q, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (batch) filter.batch = Number(batch);
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { mobile: new RegExp(q, 'i') }, { memberId: new RegExp(q, 'i') }];

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, meta: { total, page: Number(page), limit: Number(limit) } });
});

// POST /api/users  (admin) — create a member/moderator/admin directly
exports.create = asyncHandler(async (req, res) => {
  const { name, mobile, password, role = 'member', batch, profession, email, photo, paymentStatus } = req.body;
  if (!name || !mobile) throw ApiError.badRequest('নাম ও মোবাইল নম্বর আবশ্যক');
  if (!/^01[3-9]\d{8}$/.test(mobile)) throw ApiError.badRequest('সঠিক মোবাইল নম্বর দিন');

  const exists = await User.findOne({ mobile });
  if (exists) throw ApiError.conflict('এই মোবাইল নম্বরে ইতিমধ্যে একটি অ্যাকাউন্ট আছে');

  const count = await User.countDocuments();
  const memberId = makeMemberId(count + 1);

  const user = await User.create({
    name,
    mobile,
    password: password && password.length >= 6 ? password : mobile, // default password = mobile
    role: ['member', 'moderator', 'admin'].includes(role) ? role : 'member',
    memberId,
    batch: batch ? Number(batch) : undefined,
    profession: profession || '',
    email: email || '',
    photo: photo || '',
    paymentStatus: paymentStatus === 'verified' ? 'verified' : 'unverified',
  });

  // Issue a QR entry pass so the member can use the digital pass immediately
  const code = crypto.randomBytes(8).toString('hex');
  const qrDataUrl = await generateQrDataUrl({ memberId, code, name });
  await QrPass.create({ user: user._id, memberId, code, qrDataUrl });

  // Auto-join the batch (create it if new) so the member shows in that batch.
  await syncBatch(user.batch);

  res.status(201).json({
    success: true,
    message: `সদস্য যোগ করা হয়েছে — আইডি ${memberId}`,
    data: { user: user.toPublic(), defaultPassword: password && password.length >= 6 ? undefined : mobile },
  });
});

// PATCH /api/users/:id/role  (admin)
exports.setRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['member', 'moderator', 'admin'].includes(role)) throw ApiError.badRequest('অবৈধ রোল');
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  if (!user) throw ApiError.notFound();
  res.json({ success: true, data: user });
});

// PATCH /api/users/:id/status  (admin) — block / unblock
exports.setStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'blocked'].includes(status)) throw ApiError.badRequest('অবৈধ স্ট্যাটাস');
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-password');
  if (!user) throw ApiError.notFound();
  res.json({ success: true, data: user });
});

// PATCH /api/users/:id  (admin) — edit a member's core profile fields
exports.update = asyncHandler(async (req, res) => {
  const allowed = ['name', 'email', 'batch', 'profession', 'photo', 'currentAddress', 'permanentAddress', 'paymentStatus'];
  const update = {};
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  });
  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).select('-password');
  if (!user) throw ApiError.notFound();
  res.json({ success: true, data: user });
});

// DELETE /api/users/:id  (admin) — remove a member + their pass/registration link
exports.remove = asyncHandler(async (req, res) => {
  if (req.user._id.toString() === req.params.id) throw ApiError.badRequest('নিজের অ্যাকাউন্ট মুছে ফেলা যাবে না');
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound();
  const removedBatch = user.batch;
  await Promise.all([
    QrPass.deleteOne({ user: user._id }),
    Registration.updateMany({ user: user._id }, { $unset: { user: '' } }),
    user.deleteOne(),
  ]);
  // Refresh that batch's member count after removal.
  await syncBatch(removedBatch);
  res.json({ success: true, message: 'সদস্য মুছে ফেলা হয়েছে' });
});
