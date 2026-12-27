/* eslint-disable no-console */
// ── BIAHS — Production clean-for-publish ────────────────────────────────────
// Removes ALL demo/mock data from the live database so the site can go public,
// while KEEPING:
//   • the Settings singleton (site config), and
//   • one admin account (default mobile 01700000001, override with KEEP_ADMIN).
//
// Everything else is wiped: every other user, all registrations, batches,
// sponsors, donations, expenses, notices, gallery, committee, timeline,
// contact messages, SMS subscribers, and the whole community-feed dataset.
//
// SAFETY: refuses to run without the explicit --yes flag.
//   node src/seed/clean-for-publish.js --yes
//   KEEP_ADMIN=017XXXXXXXX node src/seed/clean-for-publish.js --yes
//
// Tip: take a mongodump backup BEFORE running this.

const mongoose = require('mongoose');
const env = require('../config/env');
const {
  User, Batch, Registration, Sponsor, Notice, Gallery, Expense, Donation,
  QrPass, CommitteeMember, EventTimeline, Contact, Subscriber, Settings,
  Post, Comment, Reaction, PostView, Report, Notification,
  ModerationAuditLog, EventDateVote,
} = require('../models');

const KEEP_ADMIN = process.env.KEEP_ADMIN || '01700000001';

async function run() {
  if (!process.argv.includes('--yes')) {
    console.error('✋ Refusing to run without --yes. This permanently deletes live data.');
    console.error('   Usage: node src/seed/clean-for-publish.js --yes');
    process.exit(1);
  }

  await mongoose.connect(env.mongoUri);
  console.log('• Connected to MongoDB');

  // ── Identify the admin account to keep ────────────────────────────────────
  const keptAdmin = await User.findOne({ mobile: KEEP_ADMIN });
  if (!keptAdmin) {
    console.error(`✋ No user found with mobile ${KEEP_ADMIN}. Aborting so you are not locked out.`);
    console.error('   Set KEEP_ADMIN to an existing admin mobile and retry.');
    await mongoose.disconnect();
    process.exit(1);
  }
  if (keptAdmin.role !== 'admin') {
    keptAdmin.role = 'admin';
    await keptAdmin.save();
    console.log(`• Promoted kept account ${KEEP_ADMIN} to admin`);
  }
  console.log(`• Keeping admin: ${keptAdmin.name} (${KEEP_ADMIN})`);

  // ── Snapshot counts before ────────────────────────────────────────────────
  const before = {
    users: await User.countDocuments(),
    registrations: await Registration.countDocuments(),
    batches: await Batch.countDocuments(),
    sponsors: await Sponsor.countDocuments(),
    donations: await Donation.countDocuments(),
    expenses: await Expense.countDocuments(),
    notices: await Notice.countDocuments(),
    gallery: await Gallery.countDocuments(),
    committee: await CommitteeMember.countDocuments(),
    timeline: await EventTimeline.countDocuments(),
    contact: await Contact.countDocuments(),
    subscribers: await Subscriber.countDocuments(),
    posts: await Post.countDocuments(),
    comments: await Comment.countDocuments(),
    reactions: await Reaction.countDocuments(),
    reports: await Report.countDocuments(),
    notifications: await Notification.countDocuments(),
    votes: await EventDateVote.countDocuments(),
    qrPasses: await QrPass.countDocuments(),
  };
  console.log('• Before:', JSON.stringify(before));

  // ── Wipe everything except the kept admin + settings ──────────────────────
  await Promise.all([
    User.deleteMany({ _id: { $ne: keptAdmin._id } }),
    QrPass.deleteMany({ user: { $ne: keptAdmin._id } }),
    Registration.deleteMany({}),
    Batch.deleteMany({}),
    Sponsor.deleteMany({}),
    Notice.deleteMany({}),
    Gallery.deleteMany({}),
    Expense.deleteMany({}),
    Donation.deleteMany({}),
    CommitteeMember.deleteMany({}),
    EventTimeline.deleteMany({}),
    Contact.deleteMany({}),
    Subscriber.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Reaction.deleteMany({}),
    PostView.deleteMany({}),
    Report.deleteMany({}),
    Notification.deleteMany({}),
    ModerationAuditLog.deleteMany({}),
    EventDateVote.deleteMany({}),
  ]);
  console.log('• Cleared all demo/mock collections');

  // ── Ensure the Settings singleton still exists ────────────────────────────
  const settings = await Settings.findOne({ key: 'main' });
  if (!settings) {
    await Settings.create({ key: 'main' });
    console.log('• Re-created site settings singleton');
  } else {
    console.log('• Kept existing site settings');
  }

  const after = {
    users: await User.countDocuments(),
    registrations: await Registration.countDocuments(),
    settings: await Settings.countDocuments(),
  };
  console.log('• After:', JSON.stringify(after));
  console.log('\n✓ Clean-for-publish complete. Site is now empty except settings + one admin.');
  console.log(`  Admin login: ${KEEP_ADMIN} (change the password from the panel after publishing).`);

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Clean failed:', err);
  try { await mongoose.disconnect(); } catch (_) {}
  process.exit(1);
});
