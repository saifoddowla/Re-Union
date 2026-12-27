const crypto = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { User, QrPass, Registration } = require('../models');
const { generateQrDataUrl, makeMemberId } = require('../utils/qr');
const { syncBatch } = require('../utils/syncBatch');

// The hidden owner is never listed and never mutated through the panel. Load a
// target and pretend it does not exist (404) the moment it turns out to be the
// owner — so it stays invisible even to a probing admin.
const loadMutableTarget = async (id) => {
  const target = await User.findById(id);
  if (!target || target.role === 'owner') throw ApiError.notFound();
  return target;
};

// GET /api/users  (admin) — filterable member list (the owner is always excluded)
exports.list = asyncHandler(async (req, res) => {
  const { role, batch, q, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role === 'owner') filter.role = '__hidden__'; // never expose the hidden owner
  else if (role) filter.role = role;
  else filter.role = { $ne: 'owner' };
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

// PATCH /api/users/:id/role  (admin) — never targets or produces an owner
exports.setRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['member', 'moderator', 'admin'].includes(role)) throw ApiError.badRequest('অবৈধ রোল');
  const user = await loadMutableTarget(req.params.id); // 404s if target is the owner
  user.role = role;
  await user.save();
  res.json({ success: true, data: user.toPublic() });
});

// PATCH /api/users/:id/status  (admin) — block / unblock (owner cannot be blocked)
exports.setStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'blocked'].includes(status)) throw ApiError.badRequest('অবৈধ স্ট্যাটাস');
  const user = await loadMutableTarget(req.params.id); // 404s if target is the owner
  user.status = status;
  await user.save();
  res.json({ success: true, data: user.toPublic() });
});

// PATCH /api/users/:id  (admin) — edit a member's core profile fields
exports.update = asyncHandler(async (req, res) => {
  const user = await loadMutableTarget(req.params.id); // 404s if target is the owner
  const allowed = ['name', 'email', 'batch', 'profession', 'photo', 'currentAddress', 'permanentAddress', 'paymentStatus'];
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) user[k] = req.body[k];
  });
  await user.save();
  res.json({ success: true, data: user.toPublic() });
});

// DELETE /api/users/:id  (admin) — remove a member + their pass/registration link
exports.remove = asyncHandler(async (req, res) => {
  if (req.user._id.toString() === req.params.id) throw ApiError.badRequest('নিজের অ্যাকাউন্ট মুছে ফেলা যাবে না');
  const user = await loadMutableTarget(req.params.id); // 404s if target is the owner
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

// GET /api/admin/oversight  (OWNER ONLY) — the secret oversight board.
// Lets the site owner silently watch every admin & moderator (and the wider
// membership): who they are, their status, and when they last logged in. This
// route is 404 for anyone who is not the owner (see rbac.ownerOnly).
exports.oversight = asyncHandler(async (req, res) => {
  // Every staff account (admin + moderator), excluding the owner itself.
  const staff = await User.find({ role: { $in: ['admin', 'moderator'] } })
    .select('name mobile email role status batch lastLoginAt createdAt')
    .sort({ role: 1, lastLoginAt: -1 })
    .lean();

  const [members, moderators, admins, blocked] = await Promise.all([
    User.countDocuments({ role: 'member' }),
    User.countDocuments({ role: 'moderator' }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ status: 'blocked', role: { $ne: 'owner' } }),
  ]);

  res.json({
    success: true,
    data: {
      staff,
      counts: { members, moderators, admins, blocked, staff: staff.length },
      me: { name: req.user.name, mobile: req.user.mobile, email: req.user.email },
      generatedAt: new Date().toISOString(),
    },
  });
});
