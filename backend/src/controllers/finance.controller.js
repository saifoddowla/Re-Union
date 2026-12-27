const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Expense, Donation, Sponsor, Registration } = require('../models');

/* ───────────────────────── Expenses (admin) ───────────────────────── */

exports.listExpenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.find().sort({ date: -1 });
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  res.json({ success: true, data: expenses, meta: { total } });
});

exports.createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: expense });
});

exports.updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!expense) throw ApiError.notFound();
  res.json({ success: true, data: expense });
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw ApiError.notFound();
  res.json({ success: true, message: 'ব্যয় মুছে ফেলা হয়েছে' });
});

/* ───────────────────────── Donations ───────────────────────── */

// GET /api/finance/donations  — public sees leaderboard (isPublic); members see all
exports.listDonations = asyncHandler(async (req, res) => {
  const filter = req.user ? {} : { isPublic: true };
  const donations = await Donation.find(filter).sort({ amount: -1 });
  res.json({ success: true, data: donations });
});

exports.createDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: donation });
});

exports.updateDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!donation) throw ApiError.notFound();
  res.json({ success: true, data: donation });
});

exports.deleteDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findByIdAndDelete(req.params.id);
  if (!donation) throw ApiError.notFound();
  res.json({ success: true, message: 'ডোনেশন মুছে ফেলা হয়েছে' });
});

/* ───────────────────────── Detailed report (member+) ───────────────────────── */

// GET /api/finance/report  — detailed income/expense breakdown for members & admins
exports.detailedReport = asyncHandler(async (req, res) => {
  const [verifiedPayments, sponsors, donations, expenses] = await Promise.all([
    Registration.find({ 'payment.status': 'verified' }).select('name batch payment createdAt').lean(),
    Sponsor.find().sort({ amount: -1 }).lean(),
    Donation.find().sort({ amount: -1 }).lean(),
    Expense.find().sort({ date: -1 }).lean(),
  ]);

  const incomeByCategory = {
    registration: verifiedPayments.reduce((s, p) => s + (p.payment?.amount || 0), 0),
    sponsor: sponsors.reduce((s, x) => s + x.amount, 0),
    donation: donations.reduce((s, x) => s + x.amount, 0),
  };
  const expenseByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const totalIncome = Object.values(incomeByCategory).reduce((s, v) => s + v, 0);
  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);

  res.json({
    success: true,
    data: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      incomeByCategory,
      expenseByCategory,
      sponsors,
      donations,
      expenses,
    },
  });
});

// GET /api/finance/ledger  — admin: full chronological ledger (audit)
exports.ledger = asyncHandler(async (req, res) => {
  const [payments, sponsors, donations, expenses] = await Promise.all([
    Registration.find({ 'payment.status': 'verified' }).select('name payment createdAt').lean(),
    Sponsor.find().lean(),
    Donation.find().lean(),
    Expense.find().lean(),
  ]);

  const entries = [
    ...payments.map((p) => ({
      date: p.createdAt,
      type: 'income',
      source: 'রেজিস্ট্রেশন ফি',
      ref: p.name,
      amount: p.payment.amount,
    })),
    ...sponsors.map((s) => ({ date: s.createdAt, type: 'income', source: 'স্পন্সর', ref: s.name, amount: s.amount })),
    ...donations.map((d) => ({ date: d.date, type: 'income', source: 'ডোনেশন', ref: d.donorName, amount: d.amount })),
    ...expenses.map((e) => ({ date: e.date, type: 'expense', source: e.category, ref: e.title, amount: e.amount })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json({ success: true, data: entries });
});
