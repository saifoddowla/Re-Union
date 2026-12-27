/* eslint-disable no-console */
const env = require('../config/env');
const User = require('../models/User');
const logger = require('../config/logger');

// Provision (or reconcile) the hidden super-admin ("owner") from server env on
// every boot. This account is the website owner's secret oversight login — it is
// filtered out of every admin-panel list and protected against every panel
// mutation, so it can only ever be created/changed here, from the environment.
//
// Enable it by setting in the backend .env:
//   OWNER_MOBILE=01XXXXXXXXX     (the login number — dedicate a fresh one)
//   OWNER_PASSWORD=StrongSecret   (min 6 chars; set once — the owner can change it later)
//   OWNER_EMAIL=owner@example.com (optional — lets the owner also log in by email)
//   OWNER_NAME=System Owner       (optional label; only the owner ever sees it)
//
// Leave OWNER_MOBILE empty to skip provisioning. The owner's password is set only
// at creation time; later boots never overwrite it (so an owner-chosen password
// sticks) unless OWNER_FORCE_RESET=on is set.
async function ensureOwner() {
  const { mobile, password, email, name } = env.owner;
  if (!mobile) return; // feature off — no hidden owner configured

  if (!/^01[3-9]\d{8}$/.test(mobile)) {
    logger.warn('[ensureOwner] OWNER_MOBILE is not a valid BD number — hidden owner NOT provisioned.');
    return;
  }
  if (!password || password.length < 6) {
    logger.warn('[ensureOwner] OWNER_PASSWORD missing or < 6 chars — hidden owner NOT provisioned.');
    return;
  }

  let user = await User.findOne({ mobile }).select('+password');

  if (!user) {
    // Fresh hidden owner. No memberId (kept out of member-id lookups), verified,
    // no batch — nothing that would surface it in a public list.
    user = await User.create({
      name,
      mobile,
      email,
      password, // hashed by the model pre-save hook
      role: 'owner',
      status: 'active',
      paymentStatus: 'verified',
    });
    logger.info(`[ensureOwner] Hidden owner created (${mobile}).`);
    return;
  }

  // Reconcile an existing account into the owner identity.
  let changed = false;
  if (user.role !== 'owner') { user.role = 'owner'; changed = true; }
  if (user.status !== 'active') { user.status = 'active'; changed = true; }
  if (email && user.email !== email) { user.email = email; changed = true; }

  const forceReset = (process.env.OWNER_FORCE_RESET || '').toLowerCase() === 'on';
  if (forceReset) { user.password = password; changed = true; }

  if (changed) {
    await user.save();
    logger.info(`[ensureOwner] Hidden owner reconciled (${mobile})${forceReset ? ' — password reset' : ''}.`);
  }
}

module.exports = { ensureOwner };
