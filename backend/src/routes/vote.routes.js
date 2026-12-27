const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const { makeLimiter } = require('../middleware/feedRateLimit');
const ctrl = require('../controllers/vote.controller');

const dateRules = [
  body('choice').optional({ nullable: true }).isString().isLength({ max: 120 }),
  body('suggestedDate').optional({ nullable: true }).isString().isLength({ max: 120 }),
];

// Anti–ballot-stuffing: cap vote submissions per IP. Generous enough for a shared
// household/venue Wi-Fi, tight enough to stop scripted stuffing from one address.
// (One-phone-one-vote is still the primary integrity control, enforced per mobile.)
const voteLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50,
  message: 'অল্প সময়ে অনেকবার ভোট দেওয়ার চেষ্টা — কিছুক্ষণ পর আবার চেষ্টা করুন',
});

// ── Public — OPEN one-vote-per-phone ballot (no login / no registration) ──
router.get('/options', ctrl.options);
router.get('/status', ctrl.statusByMobile);
router.get('/results', ctrl.results); // live chart — unlocked only after this phone voted

// The open ballot: নাম + ফোন + ব্যাচ + পছন্দ
router.post(
  '/open',
  voteLimiter,
  [
    body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('আপনার নাম লিখুন'),
    body('mobile').matches(/^01[3-9]\d{8}$/).withMessage('সঠিক মোবাইল নম্বর দিন'),
    body('batch').notEmpty().withMessage('ব্যাচ (SSC সাল) দিন'),
    ...dateRules,
  ],
  validate,
  ctrl.castOpen
);

// Backward-compatible endpoint (post-registration widget) — now also open.
router.post(
  '/public',
  voteLimiter,
  [body('mobile').matches(/^01[3-9]\d{8}$/).withMessage('সঠিক মোবাইল নম্বর দিন'), ...dateRules],
  validate,
  ctrl.castPublic
);

// ── Members (logged in) ────────────────────────────────────
router.use(protect);
router.get('/', ctrl.myVote);
router.post('/', dateRules, validate, ctrl.castVote);

// Full tally + batch breakdown + voter roll — organizers only
router.get('/summary', atLeast('moderator'), ctrl.summary);

module.exports = router;
