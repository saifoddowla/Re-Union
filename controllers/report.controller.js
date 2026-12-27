const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Registration, User, Expense, Donation, Sponsor, EventDateVote } = require('../models');

// Minimal CSV serializer with BOM so Excel renders Bengali (UTF-8) correctly.
function toCsv(rows) {
  if (!rows.length) return '﻿';
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(',')];
  rows.forEach((r) => lines.push(headers.map((h) => escape(r[h])).join(',')));
  return '﻿' + lines.join('\n');
}

function sendCsv(res, filename, rows) {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(toCsv(rows));
}

// GET /api/reports/export?type=registrations|members|expenses|donations|sponsors  (admin)
exports.exportCsv = asyncHandler(async (req, res) => {
  const { type } = req.query;

  switch (type) {
    case 'registrations': {
      const items = await Registration.find().sort({ createdAt: -1 }).lean();
      return sendCsv(
        res,
        'registrations.csv',
        items.map((r) => ({
          নাম: r.name,
          মোবাইল: r.mobile,
          ব্যাচ: r.batch,
          পেশা: r.profession,
          টি_শার্ট_সাইজ: r.tshirtSize || '',
          অংশগ্রহণকারী: r.totalPeople || 1,
          // Each guest as "নাম(বয়স/সম্পর্ক)=সাইজ", joined by " ; "
          অতিথি_বিবরণ: (r.guests || [])
            .map((g) => {
              const bits = [g.age != null && g.age !== '' ? `${g.age}বছর` : '', g.relation].filter(Boolean).join('/');
              return `${g.name || 'অতিথি'}${bits ? `(${bits})` : ''}=${g.tshirtSize || '-'}`;
            })
            .join(' ; '),
          অনুদান: r.donation || 0,
          পেমেন্ট_মাধ্যম: r.payment?.method,
          ট্রানজেকশন: r.payment?.transactionId,
          মোট_টাকা: r.payment?.amount ?? r.fee ?? 0,
          স্ট্যাটাস: r.status,
          সদস্য_আইডি: r.memberId,
          তারিখ: new Date(r.createdAt).toISOString().slice(0, 10),
        }))
      );
    }
    case 'members': {
      // Exclude the hidden owner from exported member lists.
      const items = await User.find({ role: { $ne: 'owner' } }).select('-password').sort({ createdAt: -1 }).lean();
      return sendCsv(
        res,
        'members.csv',
        items.map((u) => ({
          সদস্য_আইডি: u.memberId,
          নাম: u.name,
          মোবাইল: u.mobile,
          ব্যাচ: u.batch,
          রোল: u.role,
          পেমেন্ট: u.paymentStatus,
        }))
      );
    }
    case 'votes': {
      const items = await EventDateVote.find().sort({ createdAt: -1 }).lean();
      return sendCsv(
        res,
        'votes.csv',
        items.map((v) => ({
          নাম: v.name || '',
          মোবাইল: v.mobile,
          ব্যাচ: v.batch || '',
          নির্বাচিত_তারিখ: v.choice || '',
          প্রস্তাবিত_তারিখ: v.suggestedDate || '',
          সময়: new Date(v.createdAt).toISOString().slice(0, 16).replace('T', ' '),
        }))
      );
    }
    case 'expenses': {
      const items = await Expense.find().sort({ date: -1 }).lean();
      return sendCsv(
        res,
        'expenses.csv',
        items.map((e) => ({
          শিরোনাম: e.title,
          খাত: e.category,
          পরিমাণ: e.amount,
          ভাউচার: e.voucherNo,
          তারিখ: new Date(e.date).toISOString().slice(0, 10),
        }))
      );
    }
    case 'donations': {
      const items = await Donation.find().sort({ amount: -1 }).lean();
      return sendCsv(
        res,
        'donations.csv',
        items.map((d) => ({ দাতা: d.donorName, ব্যাচ: d.batch, পরিমাণ: d.amount }))
      );
    }
    case 'sponsors': {
      const items = await Sponsor.find().sort({ amount: -1 }).lean();
      return sendCsv(
        res,
        'sponsors.csv',
        items.map((s) => ({ নাম: s.name, ধরন: s.tier, অবদান: s.amount }))
      );
    }
    default:
      throw ApiError.badRequest('অজানা রিপোর্ট টাইপ');
  }
});

// GET /api/reports/admin-summary  (moderator/admin) — dashboard counters
exports.adminSummary = asyncHandler(async (req, res) => {
  const [totalMembers, pending, approved, rejected, totalSponsors, expenseAgg, donationAgg] = await Promise.all([
    User.countDocuments({ role: { $ne: 'owner' } }), // never count the hidden owner
    Registration.countDocuments({ status: 'pending' }),
    Registration.countDocuments({ status: 'approved' }),
    Registration.countDocuments({ status: 'rejected' }),
    Sponsor.countDocuments(),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Donation.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);

  res.json({
    success: true,
    data: {
      totalMembers,
      registrations: { pending, approved, rejected },
      totalSponsors,
      totalExpense: expenseAgg[0]?.total || 0,
      totalDonation: donationAgg[0]?.total || 0,
    },
  });
});
