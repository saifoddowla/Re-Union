/* eslint-disable no-console */
// ── BIAHS — Fresh production init (NO mock data) ────────────────────────────
// Use this on a brand-new server instead of `npm run seed`. It creates ONLY:
//   • the Settings singleton (so the site works), and
//   • one admin account (so you can log in and manage everything).
// No demo members, batches, finance, sponsors, gallery, etc. — the site starts
// clean and publish-ready; real content is added from the admin panel.
//
//   docker compose exec backend npm run init
//   ADMIN_MOBILE=017XXXXXXXX ADMIN_PASSWORD='StrongPass' \
//     ADMIN_NAME='প্রধান প্রশাসক' docker compose exec backend npm run init
//
// Idempotent: if the admin already exists it is left untouched.

const crypto = require('crypto');
const mongoose = require('mongoose');
const env = require('../config/env');
const { User, QrPass, Settings } = require('../models');
const { generateQrDataUrl, makeMemberId } = require('../utils/qr');

const ADMIN_MOBILE = process.env.ADMIN_MOBILE || '01700000001';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin1234';
const ADMIN_NAME = process.env.ADMIN_NAME || 'প্রধান প্রশাসক';

async function run() {
  await mongoose.connect(env.mongoUri);
  console.log('• Connected to MongoDB');

  // ── Settings singleton ────────────────────────────────────────────────────
  let settings = await Settings.findOne({ key: 'main' });
  if (!settings) {
    settings = await Settings.create({ key: 'main' });
    console.log('• Created site settings');
  } else {
    console.log('• Site settings already present');
  }

  // ── One admin account ─────────────────────────────────────────────────────
  const existing = await User.findOne({ mobile: ADMIN_MOBILE });
  if (existing) {
    console.log(`• Admin ${ADMIN_MOBILE} already exists — left untouched`);
  } else {
    const memberId = makeMemberId(1);
    const user = await User.create({
      name: ADMIN_NAME,
      mobile: ADMIN_MOBILE,
      password: ADMIN_PASSWORD,
      role: 'admin',
      memberId,
      paymentStatus: 'verified',
      email: 'admin@biahsreunion.com',
    });
    const code = crypto.randomBytes(8).toString('hex');
    const qrDataUrl = await generateQrDataUrl({ memberId, code, name: ADMIN_NAME });
    await QrPass.create({ user: user._id, memberId, code, qrDataUrl });
    console.log(`• Created admin: ${ADMIN_NAME} (${ADMIN_MOBILE})`);
  }

  console.log('\n✓ Fresh init complete — clean site with settings + one admin.');
  console.log(`  Admin login: ${ADMIN_MOBILE} / ${ADMIN_PASSWORD}`);
  console.log('  → Change the admin password from the panel after publishing.');

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Init failed:', err);
  try { await mongoose.disconnect(); } catch (_) {}
  process.exit(1);
});
