const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Settings, EventDateVote, Registration } = require('../models');

const getOptions = async () => {
  const settings = await Settings.getSingleton();
  return (settings.eventDateOptions || []).filter(Boolean);
};

// Normalize a batch year to a 4-digit number in a sane range, or null.
const cleanBatch = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n) || n < 1940 || n > 2100) return null;
  return n;
};

// How many people voted for a specific date — whether they picked it from the
// admin's options (`choice`) or proposed it themselves (`suggestedDate`). Used to
// show each voter ONLY the tally for the date they personally chose (not everyone's).
async function countForDate(date) {
  const d = (date || '').toString().trim();
  if (!d) return 0;
  return EventDateVote.countDocuments({ $or: [{ choice: d }, { suggestedDate: d }] });
}

// Build the full, live tally for every candidate date + the grand total. This is
// the "results chart" data shared by the public (post-vote) view and the panels.
async function buildTally() {
  const options = await getOptions();
  const counts = await EventDateVote.aggregate([
    { $match: { choice: { $ne: '' } } },
    { $group: { _id: '$choice', n: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  const totalVotes = await EventDateVote.countDocuments({});
  return {
    options: options.map((date) => ({ date, count: countMap[date] || 0 })),
    totalVotes,
  };
}

// Validate the input and record ONE vote per mobile. A vote is cast once and
// cannot be changed — a second attempt is rejected. No registration/membership
// is required: anyone with a valid phone number may cast a single vote.
async function recordVote({ mobile, name = '', batch = null, user = null, choice = '', suggestedDate = '' }) {
  const options = await getOptions();
  choice = (choice || '').toString().trim();
  suggestedDate = (suggestedDate || '').toString().trim().slice(0, 120);

  if (choice && suggestedDate) throw ApiError.badRequest('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন — দুটো একসাথে নয়');
  if (!choice && !suggestedDate) throw ApiError.badRequest('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন');
  if (choice && !options.includes(choice)) throw ApiError.badRequest('তারিখটি তালিকায় নেই');

  const existing = await EventDateVote.findOne({ mobile });
  if (existing) throw ApiError.conflict('আপনি ইতিমধ্যে ভোট দিয়েছেন — ভোট একবারই দেওয়া যায়, পরিবর্তন করা যায় না।');

  try {
    return await EventDateVote.create({ mobile, name: (name || '').toString().trim().slice(0, 120), batch, user, choice, suggestedDate });
  } catch (e) {
    // Race: two simultaneous submits from the same phone — the unique index wins.
    if (e && e.code === 11000) throw ApiError.conflict('আপনি ইতিমধ্যে ভোট দিয়েছেন — ভোট একবারই দেওয়া যায়।');
    throw e;
  }
}

// GET /api/event-vote/options  (public) — the admin's candidate dates.
exports.options = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { options: await getOptions() } });
});

// GET /api/event-vote/status?mobile=  (public) — has THIS phone voted yet?
// Drives the open homepage/vote widget: it decides whether to show the ballot
// (not voted) or the live results (voted). `registered` is informational only —
// voting no longer requires a registration.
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

// GET /api/event-vote/results?mobile=  (public) — LIVE tally chart.
// Results stay HIDDEN until the caller has voted. A phone that has not voted gets
// `{ locked: true }` and no numbers, so nobody can peek at the score before voting.
exports.results = asyncHandler(async (req, res) => {
  const mobile = (req.query.mobile || '').toString().trim();
  const vote = mobile ? await EventDateVote.findOne({ mobile }).lean() : null;
  if (!vote) {
    res.json({ success: true, data: { locked: true, message: 'ভোট দেওয়ার পর ফলাফল দেখতে পারবেন।' } });
    return;
  }
  const tally = await buildTally();
  res.json({
    success: true,
    data: {
      locked: false,
      ...tally,
      myChoice: vote.choice || vote.suggestedDate || '',
      myIsSuggestion: !!vote.suggestedDate,
    },
  });
});

// POST /api/event-vote/open  { name, mobile, batch, choice | suggestedDate }  (public)
// The OPEN ballot — anyone (registered or not, member or not) casts ONE vote.
exports.castOpen = asyncHandler(async (req, res) => {
  const mobile = (req.body.mobile || '').toString().trim();
  if (!/^01[3-9]\d{8}$/.test(mobile)) throw ApiError.badRequest('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন');
  const name = (req.body.name || '').toString().trim();
  if (name.length < 2) throw ApiError.badRequest('আপনার নাম লিখুন');
  const batch = cleanBatch(req.body.batch);
  if (!batch) throw ApiError.badRequest('সঠিক ব্যাচ (SSC সাল) দিন — যেমন ২০০৫');

  const vote = await recordVote({ mobile, name, batch, choice: req.body.choice, suggestedDate: req.body.suggestedDate });
  const tally = await buildTally();
  res.status(201).json({
    success: true,
    message: 'ধন্যবাদ! আপনার ভোট গৃহীত হয়েছে ✅',
    data: {
      choice: vote.choice,
      suggestedDate: vote.suggestedDate,
      myChoice: vote.choice || vote.suggestedDate || '',
      myIsSuggestion: !!vote.suggestedDate,
      ...tally,
    },
  });
});

// POST /api/event-vote/public  { mobile, name?, batch?, choice | suggestedDate }  (public)
// Backward-compatible endpoint used by the post-registration widget. Registration
// is NO LONGER required; if the mobile has a registration we borrow its name/batch
// when the caller didn't send them.
exports.castPublic = asyncHandler(async (req, res) => {
  const mobile = (req.body.mobile || '').toString().trim();
  if (!/^01[3-9]\d{8}$/.test(mobile)) throw ApiError.badRequest('সঠিক মোবাইল নম্বর দিন');
  const reg = await Registration.findOne({ mobile }).select('name batch').lean();
  const name = (req.body.name || (reg && reg.name) || '').toString().trim();
  const batch = cleanBatch(req.body.batch != null ? req.body.batch : reg && reg.batch);
  const vote = await recordVote({ mobile, name, batch, choice: req.body.choice, suggestedDate: req.body.suggestedDate });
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
    batch: cleanBatch(req.user.batch),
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

// GET /api/event-vote/summary  (moderator/admin) — full tally + batch breakdown +
// EVERY voter's নাম / ফোন / ব্যাচ / পছন্দ / সময়, plus the own-date proposals.
exports.summary = asyncHandler(async (req, res) => {
  const { options, totalVotes } = await buildTally();

  // Batch-wise participation (how many votes came from each SSC year).
  const byBatchRaw = await EventDateVote.aggregate([
    { $match: { batch: { $ne: null } } },
    { $group: { _id: '$batch', n: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ]);
  const byBatch = byBatchRaw.map((b) => ({ batch: b._id, count: b.n }));

  // Voter roll — newest first. Capped so a very large open vote can't bloat the
  // admin page; the counts above (tally / byBatch / totalVotes) stay exact.
  const ROLL_CAP = 2000;
  const votes = await EventDateVote.find({}).sort({ createdAt: -1 }).limit(ROLL_CAP).lean();
  const voters = votes.map((v) => ({
    name: v.name || 'অজ্ঞাত',
    mobile: v.mobile,
    batch: v.batch || null,
    choice: v.choice || '',
    suggestedDate: v.suggestedDate || '',
    at: v.createdAt,
  }));

  const suggestions = voters
    .filter((v) => v.suggestedDate)
    .map((s) => ({ name: s.name, mobile: s.mobile, batch: s.batch, suggestedDate: s.suggestedDate, at: s.at }));

  res.json({
    success: true,
    data: { options, totalVotes, byBatch, voters, suggestions, rollShown: voters.length, rollCapped: totalVotes > ROLL_CAP },
  });
});
