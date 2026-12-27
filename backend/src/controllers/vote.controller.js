const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Settings, EventDateVote, Registration } = require('../models');

const getOptions = async () => {
  const settings = await Settings.getSingleton();
  return (settings.eventDateOptions || []).filter(Boolean);
};

// How many people voted for a specific date — whether they picked it from the
// admin's options (`choice`) or proposed it themselves (`suggestedDate`). Used to
// show each voter ONLY the tally for the date they personally chose (not everyone's).
async function countForDate(date) {
  const d = (date || '').toString().trim();
  if (!d) return 0;
  return EventDateVote.countDocuments({ $or: [{ choice: d }, { suggestedDate: d }] });
}

// Validate the input and record ONE vote per mobile. A vote is cast once and
// cannot be changed — a second attempt is rejected.
async function recordVote({ mobile, name = '', user = null, choice = '', suggestedDate = '' }) {
  const options = await getOptions();
  choice = (choice || '').toString().trim();
  suggestedDate = (suggestedDate || '').toString().trim().slice(0, 120);

  if (choice && suggestedDate) throw ApiError.badRequest('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন — দুটো একসাথে নয়');
  if (!choice && !suggestedDate) throw ApiError.badRequest('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন');
  if (choice && !options.includes(choice)) throw ApiError.badRequest('তারিখটি তালিকায় নেই');

  const existing = await EventDateVote.findOne({ mobile });
  if (existing) throw ApiError.conflict('আপনি ইতিমধ্যে ভোট দিয়েছেন — ভোট একবারই দেওয়া যায়, পরিবর্তন করা যায় না।');

  return EventDateVote.create({ mobile, name, user, choice, suggestedDate });
}

// GET /api/event-vote/options  (public) — the admin's candidate dates.
exports.options = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { options: await getOptions() } });
});

// GET /api/event-vote/status?mobile=  (public) — a registrant's vote status,
// used by the optional voting step shown right after registration.
exports.statusByMobile = asyncHandler(async (req, res) => {
  const mobile = (req.query.mobile || '').toString().trim();
  const options = await getOptions();
  const registered = mobile ? !!(await Registration.findOne({ mobile }).select('_id')) : false;
  const vote = mobile ? await EventDateVote.findOne({ mobile }).lean() : null;
  const dateCount = vote ? await countForDate(vote.choice || vote.suggestedDate) : 0;
  res.json({
    success: true,
    data: {
      options,
      registered,
      hasVoted: !!vote,
      myVote: vote ? { choice: vote.choice, suggestedDate: vote.suggestedDate, at: vote.createdAt, dateCount } : null,
    },
  });
});

// POST /api/event-vote/public  { mobile, choice | suggestedDate }  (public)
// Cast the one-time vote right after registration — only for a registered mobile.
exports.castPublic = asyncHandler(async (req, res) => {
  const mobile = (req.body.mobile || '').toString().trim();
  if (!/^01[3-9]\d{8}$/.test(mobile)) throw ApiError.badRequest('সঠিক মোবাইল নম্বর দিন');
  const reg = await Registration.findOne({ mobile }).select('name');
  if (!reg) throw ApiError.badRequest('এই নম্বরে কোনো রেজিস্ট্রেশন পাওয়া যায়নি — আগে রেজিস্ট্রেশন করুন');
  const vote = await recordVote({ mobile, name: reg.name, choice: req.body.choice, suggestedDate: req.body.suggestedDate });
  const dateCount = await countForDate(vote.choice || vote.suggestedDate);
  res.status(201).json({ success: true, message: 'ধন্যবাদ! আপনার ভোট গৃহীত হয়েছে ✅', data: { choice: vote.choice, suggestedDate: vote.suggestedDate, dateCount } });
});

// GET /api/event-vote  (member) — the caller's candidate dates + their vote.
exports.myVote = asyncHandler(async (req, res) => {
  const options = await getOptions();
  const vote = await EventDateVote.findOne({ mobile: req.user.mobile }).lean();
  const dateCount = vote ? await countForDate(vote.choice || vote.suggestedDate) : 0;
  res.json({
    success: true,
    data: {
      options,
      hasVoted: !!vote,
      myVote: vote ? { choice: vote.choice, suggestedDate: vote.suggestedDate, at: vote.createdAt, dateCount } : null,
    },
  });
});

// POST /api/event-vote  (member) — one-time vote from the dashboard.
exports.castVote = asyncHandler(async (req, res) => {
  const vote = await recordVote({
    mobile: req.user.mobile,
    name: req.user.name,
    user: req.user._id,
    choice: req.body.choice,
    suggestedDate: req.body.suggestedDate,
  });
  const dateCount = await countForDate(vote.choice || vote.suggestedDate);
  res.json({
    success: true,
    message: vote.choice ? 'আপনার ভোট গৃহীত হয়েছে ✅' : 'আপনার প্রস্তাবিত তারিখ জমা হয়েছে ✅',
    data: { choice: vote.choice, suggestedDate: vote.suggestedDate, dateCount },
  });
});

// GET /api/event-vote/summary  (moderator/admin) — tallies + members' proposals.
exports.summary = asyncHandler(async (req, res) => {
  const options = await getOptions();
  const counts = await EventDateVote.aggregate([
    { $match: { choice: { $ne: '' } } },
    { $group: { _id: '$choice', n: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  const suggestions = await EventDateVote.find({ suggestedDate: { $ne: '' } }).sort({ createdAt: -1 }).lean();
  const totalVotes = await EventDateVote.countDocuments({});

  res.json({
    success: true,
    data: {
      options: options.map((date) => ({ date, count: countMap[date] || 0 })),
      totalVotes,
      suggestions: suggestions.map((s) => ({ name: s.name, mobile: s.mobile, suggestedDate: s.suggestedDate, at: s.createdAt })),
    },
  });
});
