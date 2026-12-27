const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const ctrl = require('../controllers/vote.controller');

const dateRules = [
  body('choice').optional({ nullable: true }).isString().isLength({ max: 120 }),
  body('suggestedDate').optional({ nullable: true }).isString().isLength({ max: 120 }),
];

// ── Public — optional vote right after registration (one vote per mobile) ──
router.get('/options', ctrl.options);
router.get('/status', ctrl.statusByMobile);
router.post(
  '/public',
  [body('mobile').matches(/^01[3-9]\d{8}$/).withMessage('সঠিক মোবাইল নম্বর দিন'), ...dateRules],
  validate,
  ctrl.castPublic
);

// ── Members (logged in) ────────────────────────────────────
router.use(protect);
router.get('/', ctrl.myVote);
router.post('/', dateRules, validate, ctrl.castVote);

// Tally + suggestions — organizers only
router.get('/summary', atLeast('moderator'), ctrl.summary);

module.exports = router;
