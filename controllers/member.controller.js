const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { User, QrPass, Notice, Batch } = require('../models');

// GET /api/member/profile  — current member's full profile
exports.profile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('registration');
  res.json({ success: true, data: user });
});

// PATCH /api/member/profile  — update editable fields
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'email', 'profession', 'photo', 'currentAddress', 'permanentAddress'];
  const update = {};
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  });
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
  res.json({ success: true, data: user });
});

// GET /api/member/qr-pass  — the digital entry pass (QR + member id)
exports.qrPass = asyncHandler(async (req, res) => {
  const pass = await QrPass.findOne({ user: req.user._id });
  if (!pass) throw ApiError.notFound('QR পাস এখনো তৈরি হয়নি — রেজিস্ট্রেশন অনুমোদনের অপেক্ষা করুন');
  res.json({
    success: true,
    data: {
      memberId: pass.memberId,
      qrDataUrl: pass.qrDataUrl,
      name: req.user.name,
      batch: req.user.batch,
      issuedAt: pass.issuedAt,
      eventDate: env.eventDate,
    },
  });
});

// GET /api/member/my-batch  — member's batch info + batchmates
exports.myBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findOne({ year: req.user.batch });
  const members = await User.find({ batch: req.user.batch, role: { $nin: ['admin', 'owner'] } })
    .select('name memberId profession photo')
    .sort({ name: 1 });
  res.json({ success: true, data: { batch, members } });
});

// GET /api/member/notices  — public + member notices
exports.notices = asyncHandler(async (req, res) => {
  const notices = await Notice.find({ isPublished: true }).sort({ publishedAt: -1 });
  res.json({ success: true, data: notices });
});
