/* eslint-disable no-console */
const crypto = require('crypto');
const mongoose = require('mongoose');
const env = require('../config/env');
const {
  User, Batch, Registration, Sponsor, Notice, Gallery, Expense, Donation, QrPass, CommitteeMember, EventTimeline, Contact, Settings,
} = require('../models');
const { generateQrDataUrl, makeMemberId } = require('../utils/qr');
const seed = require('./data');

const FIRST = ['মোঃ আব্দুল', 'মোঃ রফিকুল', 'মোঃ শাহিন', 'মোঃ জাহিদ', 'মোঃ সেলিম', 'মোঃ নুরুল', 'মোঃ কামাল', 'মোঃ জসিম', 'মোঃ হাবিব', 'মোঃ আনিস', 'মোঃ ফারুক', 'মোঃ মামুন', 'ফারহানা', 'নাসরিন', 'সাবিনা', 'রুমানা', 'তানিয়া', 'শিরিন'];
const LAST = ['ইসলাম', 'হোসেন', 'রহমান', 'আহমেদ', 'করিম', 'উদ্দিন', 'হক', 'মিয়া', 'সরকার', 'খান', 'চৌধুরী', 'আক্তার', 'বেগম', 'সুলতানা'];
const PROFESSIONS = ['শিক্ষক', 'প্রকৌশলী', 'চিকিৎসক', 'ব্যবসায়ী', 'ব্যাংকার', 'সরকারি চাকরিজীবী', 'কৃষিবিদ', 'আইনজীবী', 'সাংবাদিক', 'প্রবাসী'];
const METHODS = ['bkash', 'nagad', 'rocket'];

const pick = (arr, i) => arr[i % arr.length];
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

async function run({ destroy = false } = {}) {
  await mongoose.connect(env.mongoUri);
  console.log('• Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}), Batch.deleteMany({}), Registration.deleteMany({}), Sponsor.deleteMany({}),
    Notice.deleteMany({}), Gallery.deleteMany({}), Expense.deleteMany({}), Donation.deleteMany({}),
    QrPass.deleteMany({}), CommitteeMember.deleteMany({}), EventTimeline.deleteMany({}), Contact.deleteMany({}), Settings.deleteMany({}),
  ]);
  console.log('• Cleared existing collections');

  if (destroy) {
    console.log('✓ Database emptied (--destroy). Done.');
    await mongoose.disconnect();
    return;
  }

  // ── Site settings singleton (dynamic config) ───
  await Settings.create({ key: 'main' });
  console.log('• Created site settings');

  // ── Static content ──────────────────────────────
  await Batch.insertMany(seed.batches);
  await Sponsor.insertMany(seed.sponsors);
  await Donation.insertMany(seed.donations);
  await Expense.insertMany(seed.expenses);
  await Notice.insertMany(seed.notices);
  await EventTimeline.insertMany(seed.timeline);
  await CommitteeMember.insertMany(seed.committee);
  await Gallery.insertMany(seed.gallery);
  console.log('• Inserted static content (batches, sponsors, donations, expenses, notices, timeline, committee, gallery)');

  // ── Demo accounts ───────────────────────────────
  let memberSeq = 0;
  for (const acc of seed.demoAccounts) {
    memberSeq += 1;
    const memberId = makeMemberId(memberSeq);
    const user = await User.create({
      name: acc.name, mobile: acc.mobile, password: acc.password, role: acc.role,
      batch: acc.batch, profession: acc.profession, memberId, paymentStatus: 'verified',
      email: `${acc.role}@biahsreunion.com`,
    });
    const code = crypto.randomBytes(8).toString('hex');
    const qrDataUrl = await generateQrDataUrl({ memberId, code, name: acc.name });
    await QrPass.create({ user: user._id, memberId, code, qrDataUrl });
  }
  console.log('• Created demo accounts (admin / moderator / member) with QR passes');

  // ── Generated registered members per batch ──────
  let mobileSeq = 0;
  const usersBulk = [];
  const regsBulk = [];
  for (const b of seed.batches) {
    for (let i = 0; i < b.registeredMembers; i += 1) {
      memberSeq += 1;
      mobileSeq += 1;
      const memberId = makeMemberId(memberSeq);
      const name = `${pick(FIRST, mobileSeq)} ${pick(LAST, mobileSeq + 3)}`;
      const mobile = `019${String(10000000 + mobileSeq).slice(-8)}`;
      const profession = rand(PROFESSIONS);
      const regId = new mongoose.Types.ObjectId();
      const userId = new mongoose.Types.ObjectId();

      regsBulk.push({
        _id: regId, name, mobile, batch: b.year, profession,
        email: '', currentAddress: 'সরিষাবাড়ী, জামালপুর', permanentAddress: 'সরিষাবাড়ী, জামালপুর',
        fee: env.registrationFee,
        payment: { method: rand(METHODS), transactionId: `TXN${Date.now()}${mobileSeq}`, amount: env.registrationFee, status: 'verified' },
        status: 'approved', memberId, user: userId,
      });
      usersBulk.push({
        _id: userId, name, mobile, password: mobile, role: 'member', memberId, batch: b.year,
        profession, paymentStatus: 'verified', registration: regId,
      });
    }
  }
  // Hash passwords for bulk users (insertMany skips pre-save hooks).
  const bcrypt = require('bcryptjs');
  for (const u of usersBulk) u.password = await bcrypt.hash(u.password, 10);
  await User.insertMany(usersBulk, { ordered: false });
  await Registration.insertMany(regsBulk, { ordered: false });
  console.log(`• Generated ${usersBulk.length} approved member registrations across ${seed.batches.length} batches`);

  // ── A few pending / rejected registrations (for moderator demo) ──
  const pending = [];
  for (let i = 0; i < 8; i += 1) {
    mobileSeq += 1;
    const name = `${pick(FIRST, mobileSeq + 5)} ${pick(LAST, mobileSeq)}`;
    pending.push({
      name, mobile: `017${String(20000000 + mobileSeq).slice(-8)}`, batch: rand(seed.batches).year,
      profession: rand(PROFESSIONS), currentAddress: 'জামালপুর',
      fee: env.registrationFee,
      payment: { method: rand(METHODS), transactionId: `TXNPEND${mobileSeq}`, amount: env.registrationFee, status: 'pending' },
      status: i < 6 ? 'pending' : 'rejected',
    });
  }
  await Registration.insertMany(pending);
  console.log('• Added pending/rejected registrations for moderator review demo');

  // ── A sample contact message ────────────────────
  await Contact.create({ name: 'একজন শুভানুধ্যায়ী', email: 'wellwisher@example.com', message: 'পুনর্মিলনীর সাফল্য কামনা করি।' });

  console.log('\n✓ Seeding complete!\n');
  console.log('  Demo accounts:');
  console.log('   Admin     → 01700000001 / admin1234');
  console.log('   Moderator → 01700000002 / mod1234');
  console.log('   Member    → 01700000003 / member1234\n');
  await mongoose.disconnect();
}

run({ destroy: process.argv.includes('--destroy') }).catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
