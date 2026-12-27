const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Post, Comment, Report, User } = require('../models');
const { sanitizePlain } = require('../utils/sanitizeContent');
const { notifyMany } = require('../utils/notify');

const REASONS = ['spam', 'harassment', 'hate', 'violence', 'nudity', 'misinformation', 'personal_info', 'other'];
const REASON_BN = {
  spam: 'স্প্যাম',
  harassment: 'হয়রানি',
  hate: 'বিদ্বেষমূলক',
  violence: 'সহিংসতা',
  nudity: 'অশ্লীলতা',
  misinformation: 'বিভ্রান্তিকর তথ্য',
  personal_info: 'ব্যক্তিগত তথ্য ফাঁস',
  other: 'অন্যান্য',
};
const MODELS = { Post, Comment };

const isReportable = (target, targetType) =>
  targetType === 'Post' ? target.status === 'approved' : target.status === 'visible';

// POST /api/feed/reports  { targetType, targetId, reason, details? }
// One report per user per target (deduped by unique index). New reports bump the
// target's open-report count and notify moderators.
exports.createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason } = req.body;
  if (!['Post', 'Comment'].includes(targetType)) throw ApiError.badRequest('টার্গেটের ধরন সঠিক নয়');
  if (!REASONS.includes(reason)) throw ApiError.badRequest('রিপোর্টের কারণ সঠিক নয়');

  const Model = MODELS[targetType];
  const target = await Model.findById(targetId).select('_id status author post');
  if (!target) throw ApiError.notFound('খুঁজে পাওয়া যায়নি');
  if (!isReportable(target, targetType)) throw ApiError.badRequest('এটি রিপোর্ট করা যাবে না');
  if (String(target.author) === String(req.user._id)) throw ApiError.badRequest('নিজের কন্টেন্ট রিপোর্ট করা যায় না');

  const details = sanitizePlain(req.body.details || '').slice(0, 2000);

  // Atomic dedup: insert only if this user hasn't reported this target before.
  const prev = await Report.findOneAndUpdate(
    { targetType, target: target._id, reporter: req.user._id },
    { $setOnInsert: { targetType, target: target._id, reporter: req.user._id, reason, details, status: 'open' } },
    { upsert: true, new: false, setDefaultsOnInsert: false }
  );

  if (prev) {
    return res.json({ success: true, data: { alreadyReported: true }, message: 'আপনি ইতিমধ্যে এটি রিপোর্ট করেছেন' });
  }

  // New report: bump open-report count and notify moderators.
  await Model.findByIdAndUpdate(target._id, { $inc: { 'counts.reports': 1 } });

  const created = await Report.findOne({ targetType, target: target._id, reporter: req.user._id }).select('_id');
  const postId = targetType === 'Post' ? target._id : target.post;
  const mods = await User.find({ role: { $in: ['moderator', 'admin'] }, status: 'active' }).select('_id').lean();
  await notifyMany(
    mods.map((m) => m._id),
    {
      actor: req.user._id,
      type: 'report',
      entityType: 'Report',
      entity: created ? created._id : undefined,
      post: postId,
      messageBn: `একটি ${targetType === 'Post' ? 'পোস্ট' : 'মন্তব্য'} রিপোর্ট করা হয়েছে — ${REASON_BN[reason]}`,
    }
  );

  res.status(201).json({ success: true, data: { reported: true }, message: 'রিপোর্টের জন্য ধন্যবাদ — মডারেটররা বিষয়টি দেখবেন' });
});

exports.REASONS = REASONS;
