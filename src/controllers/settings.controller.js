const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');
const { Settings } = require('../models');

// GET /api/settings  (public) — site-wide config consumed by the frontend.
// featureFeed is surfaced here so the frontend can show/hide the community
// module in one place (nav + routes) without a separate probe.
exports.get = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  const data = typeof settings.toObject === 'function' ? settings.toObject() : { ...settings };
  data.featureFeed = env.featureFeed;
  // Never cache site config — admin edits must show up immediately on next load.
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({ success: true, data });
});

// PUT /api/settings  (admin) — update any subset of fields
exports.update = asyncHandler(async (req, res) => {
  const doc = await Settings.getSingleton();
  const editable = [
    'siteName', 'schoolName', 'schoolShort', 'slogan', 'established', 'location', 'logo',
    'address', 'phone', 'email', 'facebook',
    'eventDate', 'eventDateLabel', 'registrationFee', 'eventDateOptions',
    'heroTitleLine1', 'heroTitleLine2', 'heroSubtitle',
    'leaderMessages', 'paymentNumbers', 'registrationOpen',
  ];
  editable.forEach((k) => {
    if (req.body[k] !== undefined) doc[k] = req.body[k];
  });
  await doc.save();
  res.json({ success: true, message: 'সেটিংস হালনাগাদ হয়েছে', data: doc });
});
