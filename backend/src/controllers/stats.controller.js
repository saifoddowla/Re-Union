const asyncHandler = require('../utils/asyncHandler');
const { Registration, Batch, Sponsor, Expense, Donation, User, Settings } = require('../models');

// Computes total verified income across all sources.
async function computeIncome() {
  const [paid, sponsorAgg, donationAgg] = await Promise.all([
    Registration.aggregate([
      { $match: { 'payment.status': 'verified' } },
      { $group: { _id: null, total: { $sum: '$payment.amount' } } },
    ]),
    Sponsor.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Donation.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);
  return {
    registration: paid[0]?.total || 0,
    sponsor: sponsorAgg[0]?.total || 0,
    donation: donationAgg[0]?.total || 0,
  };
}

// GET /api/stats/overview  — public hero counters + countdown config
exports.overview = asyncHandler(async (req, res) => {
  const [registrations, batches, sponsors, income, expenseAgg, members, settings] = await Promise.all([
    Registration.countDocuments({ status: 'approved' }),
    Batch.countDocuments(),
    Sponsor.countDocuments({ isActive: true }),
    computeIncome(),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    User.countDocuments({ role: { $in: ['member', 'moderator', 'admin'] } }),
    Settings.getSingleton(),
  ]);

  const totalIncome = income.registration + income.sponsor + income.donation;
  const totalExpense = expenseAgg[0]?.total || 0;

  // Today's registrations
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayRegistrations = await Registration.countDocuments({ createdAt: { $gte: startOfDay } });

  res.json({
    success: true,
    data: {
      totalRegistrations: registrations,
      totalMembers: members,
      totalBatches: batches,
      totalSponsors: sponsors,
      totalFund: totalIncome,
      totalExpense,
      currentBalance: totalIncome - totalExpense,
      todayRegistrations,
      eventDate: settings.eventDate,
      registrationFee: settings.registrationFee,
    },
  });
});

// GET /api/stats/finance-summary  — public finance cards + income source breakdown
exports.financeSummary = asyncHandler(async (req, res) => {
  const [income, expenseAgg] = await Promise.all([
    computeIncome(),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);
  const totalIncome = income.registration + income.sponsor + income.donation;
  const totalExpense = expenseAgg[0]?.total || 0;

  res.json({
    success: true,
    data: {
      totalCollection: totalIncome,
      totalExpense,
      currentBalance: totalIncome - totalExpense,
      incomeSources: [
        { key: 'registration', label: 'রেজিস্ট্রেশন', value: income.registration },
        { key: 'sponsor', label: 'স্পন্সর', value: income.sponsor },
        { key: 'donation', label: 'ডোনেশন', value: income.donation },
      ],
    },
  });
});

// GET /api/stats/batch-participation  — table + chart of batch-wise numbers.
// registeredMembers is computed live from real members (source of truth).
exports.batchParticipation = asyncHandler(async (req, res) => {
  const [batches, agg] = await Promise.all([
    Batch.find().sort({ year: 1 }).lean(),
    User.aggregate([
      { $match: { role: { $nin: ['admin', 'owner'] }, batch: { $ne: null } } },
      { $group: { _id: '$batch', c: { $sum: 1 } } },
    ]),
  ]);
  const live = new Map(agg.map((x) => [x._id, x.c]));
  const data = batches.map((b) => {
    const registeredMembers = live.get(b.year) ?? 0;
    return {
      year: b.year,
      totalMembers: b.totalMembers,
      registeredMembers,
      attendance: b.attendance,
      progress: b.totalMembers ? Math.round((registeredMembers / b.totalMembers) * 100) : 0,
    };
  });
  res.json({ success: true, data });
});

// GET /api/stats/monthly-registrations  — registrations grouped by month
exports.monthlyRegistrations = asyncHandler(async (req, res) => {
  const agg = await Registration.aggregate([
    { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
  ]);
  const months = ['জানু', 'ফেব', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্ট', 'অক্টো', 'নভে', 'ডিসে'];
  const data = agg.map((r) => ({ label: months[r._id.m - 1], count: r.count }));
  res.json({ success: true, data });
});
