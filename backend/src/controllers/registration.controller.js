const crypto = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { Registration, User, Batch, QrPass, Settings } = require('../models');
const { generateQrDataUrl, makeMemberId } = require('../utils/qr');
const { syncBatch } = require('../utils/syncBatch');

// Per-family-member fee (পুনর্মিলনী ফরম: প্রত্যেক অংশগ্রহণকারী পরিবারের প্রতিজন ৫০০ টাকা)
const FAMILY_MEMBER_FEE = 500;

// POST /api/registrations  (public) — submit a new registration
exports.create = asyncHandler(async (req, res) => {
  const body = req.body;
  const existing = await Registration.findOne({ mobile: body.mobile, status: { $ne: 'rejected' } });
  if (existing) throw ApiError.conflict('এই মোবাইল নম্বর দিয়ে ইতিমধ্যে রেজিস্ট্রেশন করা হয়েছে');

  // Server-side money math — never trust a client-computed total.
  const familyMembers = Math.max(0, parseInt(body.familyMembers, 10) || 0);
  const donation = Math.max(0, parseInt(body.donation, 10) || 0);
  const totalAmount = env.registrationFee + familyMembers * FAMILY_MEMBER_FEE + donation;

  // ফরম নং is auto-assigned server-side (atomic serial), never taken from the client.
  const seqDoc = await Settings.findOneAndUpdate(
    { key: 'main' },
    { $inc: { regFormSeq: 1 } },
    { new: true, upsert: true }
  );
  const formNo = String(seqDoc.regFormSeq).padStart(4, '0');
  // Auto registration id: batch + serial (e.g. 2005-0001)
  const regCode = `${parseInt(body.batch, 10)}-${formNo}`;

  const reg = await Registration.create({
    name: body.name,
    mobile: body.mobile,
    email: body.email,
    batch: body.batch,
    profession: body.profession,
    fatherName: body.fatherName || '',
    currentAddress: body.currentAddress,
    permanentAddress: body.permanentAddress,
    eventDatePreference: body.eventDatePreference || '',
    formNo,
    regCode,
    familyMembers,
    totalPeople: 1 + familyMembers,
    donation,
    donationWords: body.donationWords || '',
    amountWords: body.amountWords || '',
    tshirtSize: body.tshirtSize || '',
    photo: req.files?.photo?.[0] ? `/uploads/${req.files.photo[0].filename}` : (body.photo || ''),
    fee: env.registrationFee,
    payment: {
      method: body.paymentMethod,
      transactionId: body.transactionId || '',
      amount: totalAmount,
      screenshot: req.files?.screenshot?.[0] ? `/uploads/${req.files.screenshot[0].filename}` : (body.screenshot || ''),
      status: 'pending',
    },
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'রেজিস্ট্রেশন সফল হয়েছে! যাচাইয়ের পর আপনাকে জানানো হবে।',
    data: { id: reg._id, status: reg.status, formNo: reg.formNo, regCode: reg.regCode },
  });
});

// POST /api/registrations/offline  (moderator/admin) — manually enter a person who
// registered on paper and paid in person. Creates an already-approved + payment-
// verified registration AND a member account (so they can log in and vote), and
// records WHO added it (name + role) for full traceability.
exports.createOffline = asyncHandler(async (req, res) => {
  const b = req.body;
  const mobile = String(b.mobile || '').trim();
  const existing = await Registration.findOne({ mobile, status: { $ne: 'rejected' } });
  if (existing) throw ApiError.conflict('এই মোবাইল নম্বর দিয়ে ইতিমধ্যে রেজিস্ট্রেশন করা হয়েছে');

  const batch = parseInt(b.batch, 10);
  const familyMembers = Math.max(0, parseInt(b.familyMembers, 10) || 0);
  const donation = Math.max(0, parseInt(b.donation, 10) || 0);
  const computed = env.registrationFee + familyMembers * FAMILY_MEMBER_FEE + donation;
  // Amount actually collected — defaults to the computed total, but the entering
  // staff can override it (e.g. a discount or a partial cash payment).
  const amount = b.amount !== undefined && b.amount !== '' && b.amount !== null
    ? Math.max(0, parseInt(b.amount, 10) || 0)
    : computed;

  // Atomic form serial + reg code (same scheme as online registration).
  const seqDoc = await Settings.findOneAndUpdate(
    { key: 'main' },
    { $inc: { regFormSeq: 1 } },
    { new: true, upsert: true }
  );
  const formNo = String(seqDoc.regFormSeq).padStart(4, '0');
  const regCode = `${batch}-${formNo}`;

  const count = await User.countDocuments();
  const memberId = makeMemberId(count + 1);

  const reg = await Registration.create({
    name: b.name,
    mobile,
    email: b.email || '',
    batch,
    profession: b.profession || '',
    currentAddress: b.currentAddress || '',
    permanentAddress: b.permanentAddress || '',
    formNo,
    regCode,
    familyMembers,
    totalPeople: 1 + familyMembers,
    donation,
    tshirtSize: b.tshirtSize || '',
    fee: env.registrationFee,
    payment: {
      method: ['bkash', 'nagad', 'rocket', 'cash'].includes(b.paymentMethod) ? b.paymentMethod : 'cash',
      transactionId: b.transactionId || '',
      amount,
      status: 'verified',
    },
    status: 'approved',
    memberId,
    reviewedBy: req.user._id,
    reviewedAt: new Date(),
    source: 'offline',
    addedBy: req.user._id,
    addedByName: req.user.name,
    addedByRole: req.user.role,
  });

  // Member account so they can log in and vote (default password = mobile number).
  let user = await User.findOne({ mobile });
  if (!user) {
    user = await User.create({
      name: b.name,
      mobile,
      email: b.email || '',
      password: mobile, // temporary; hashed by model hook
      role: 'member',
      memberId,
      batch,
      profession: b.profession || '',
      currentAddress: b.currentAddress || '',
      permanentAddress: b.permanentAddress || '',
      paymentStatus: 'verified',
      registration: reg._id,
    });
  }
  reg.user = user._id;
  await reg.save();

  // Issue QR entry pass + auto-join the batch (mirrors online approval).
  const code = crypto.randomBytes(8).toString('hex');
  const qrDataUrl = await generateQrDataUrl({ memberId, code, name: b.name });
  await QrPass.findOneAndUpdate(
    { user: user._id },
    { user: user._id, memberId, code, qrDataUrl, issuedAt: new Date() },
    { upsert: true, new: true }
  );
  await syncBatch(batch);

  res.status(201).json({
    success: true,
    message: `অফলাইন রেজিস্ট্রেশন যুক্ত হয়েছে — সদস্য আইডি ${memberId}`,
    data: { memberId, defaultPassword: mobile, regCode, name: b.name },
  });
});

// GET /api/registrations/status?mobile=01...  (public) — check own status
exports.status = asyncHandler(async (req, res) => {
  const { mobile } = req.query;
  if (!mobile) throw ApiError.badRequest('মোবাইল নম্বর দিন');
  const reg = await Registration.findOne({ mobile }).sort({ createdAt: -1 });
  if (!reg) throw ApiError.notFound('এই নম্বরে কোনো রেজিস্ট্রেশন পাওয়া যায়নি');
  res.json({
    success: true,
    data: {
      name: reg.name,
      batch: reg.batch,
      status: reg.status,
      paymentStatus: reg.payment.status,
      memberId: reg.memberId,
      submittedAt: reg.createdAt,
      // Receipt-slip fields — the downloadable copy is only offered once approved.
      formNo: reg.formNo || '',
      totalPeople: reg.totalPeople || 1,
      amount: reg.payment.amount || reg.fee,
      transactionId: reg.payment.transactionId || '',
      tshirtSize: reg.tshirtSize || '',
      regCode: reg.regCode || '',
      regShortId: String(reg._id).slice(-8).toUpperCase(),
    },
  });
});

// GET /api/registrations  (moderator/admin) — filterable list
exports.list = asyncHandler(async (req, res) => {
  const { status, batch, q, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (batch) filter.batch = Number(batch);
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { mobile: new RegExp(q, 'i') }];

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Registration.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Registration.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, meta: { total, page: Number(page), limit: Number(limit) } });
});

// GET /api/registrations/:id
exports.getOne = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id);
  if (!reg) throw ApiError.notFound();
  res.json({ success: true, data: reg });
});

// PATCH /api/registrations/:id/approve  (moderator/admin)
// Verifies payment, creates a member user account, issues a QR entry pass.
exports.approve = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id);
  if (!reg) throw ApiError.notFound();
  if (reg.status === 'approved') throw ApiError.badRequest('ইতিমধ্যে অনুমোদিত');

  const count = await User.countDocuments();
  const memberId = makeMemberId(count + 1);

  // Create the member account (default password = mobile number; member changes later)
  let user = await User.findOne({ mobile: reg.mobile });
  if (!user) {
    user = await User.create({
      name: reg.name,
      mobile: reg.mobile,
      email: reg.email,
      password: reg.mobile, // temporary; hashed by model hook
      role: 'member',
      memberId,
      batch: reg.batch,
      profession: reg.profession,
      photo: reg.photo,
      currentAddress: reg.currentAddress,
      permanentAddress: reg.permanentAddress,
      paymentStatus: 'verified',
      registration: reg._id,
    });
  }

  reg.status = 'approved';
  reg.payment.status = 'verified';
  reg.memberId = memberId;
  reg.user = user._id;
  reg.reviewedBy = req.user._id;
  reg.reviewedAt = new Date();
  reg.reviewNote = req.body.note || '';
  await reg.save();

  // Issue QR entry pass
  const code = crypto.randomBytes(8).toString('hex');
  const qrDataUrl = await generateQrDataUrl({ memberId, code, name: reg.name });
  await QrPass.findOneAndUpdate(
    { user: user._id },
    { user: user._id, memberId, code, qrDataUrl, issuedAt: new Date() },
    { upsert: true, new: true }
  );

  // Update batch counters
  // Auto-join the batch: create it if it doesn't exist yet and refresh its
  // member count from real data. The member is now part of this batch everywhere.
  await syncBatch(reg.batch);

  res.json({
    success: true,
    message: `রেজিস্ট্রেশন অনুমোদিত — সদস্য আইডি ${memberId}`,
    data: { memberId, defaultPassword: reg.mobile },
  });
});

// PATCH /api/registrations/:id/reject  (moderator/admin)
exports.reject = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id);
  if (!reg) throw ApiError.notFound();
  reg.status = 'rejected';
  reg.payment.status = 'rejected';
  reg.reviewedBy = req.user._id;
  reg.reviewedAt = new Date();
  reg.reviewNote = req.body.note || '';
  await reg.save();
  res.json({ success: true, message: 'রেজিস্ট্রেশন বাতিল করা হয়েছে' });
});
