const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const upload = require('../middleware/upload');
const ctrl = require('../controllers/registration.controller');

// Public — submit registration (with optional photo + payment screenshot)
router.post(
  '/',
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'screenshot', maxCount: 1 },
  ]),
  [
    body('name').trim().notEmpty().withMessage('নাম আবশ্যক'),
    body('mobile').matches(/^01[3-9]\d{8}$/).withMessage('সঠিক মোবাইল নম্বর দিন'),
    body('batch').isInt({ min: 1950, max: 2035 }).withMessage('ব্যাচ (সাল) সঠিকভাবে দিন'),
    body('paymentMethod').isIn(['bkash', 'nagad', 'rocket', 'cash']).withMessage('পেমেন্ট মাধ্যম নির্বাচন করুন'),
    // Cash deposits (নগদ টাকা জমা) have no transaction id — required otherwise.
    body('transactionId').custom((v, { req }) => {
      if ((req.body.paymentMethod || '') === 'cash') return true;
      if (!v || !String(v).trim()) throw new Error('ট্রানজেকশন আইডি দিন');
      return true;
    }),
    body('familyMembers').optional({ nullable: true }).isInt({ min: 0, max: 50 }).withMessage('ফ্যামিলি সদস্য সংখ্যা সঠিক নয়'),
    // guests arrives as a JSON string (multipart form) — detailed sanitising is
    // done in the controller (parseGuests). Just cap its raw length here.
    body('guests').optional({ nullable: true }).isLength({ max: 20000 }).withMessage('অংশগ্রহণকারীর তথ্য সঠিক নয়'),
    body('donation').optional({ nullable: true }).isInt({ min: 0 }).withMessage('অনুদানের পরিমাণ সঠিক নয়'),
    body('tshirtSize').optional({ nullable: true }).isIn(['', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL']).withMessage('টি-শার্ট সাইজ সঠিক নয়'),
  ],
  validate,
  ctrl.create
);

// Public — check status by mobile
router.get('/status', ctrl.status);

// Moderator / Admin — manually add an offline (paper-form) registrant.
router.post(
  '/offline',
  protect,
  atLeast('moderator'),
  [
    body('name').trim().notEmpty().withMessage('নাম আবশ্যক'),
    body('mobile').matches(/^01[3-9]\d{8}$/).withMessage('সঠিক মোবাইল নম্বর দিন'),
    body('batch').isInt({ min: 1950, max: 2035 }).withMessage('ব্যাচ (সাল) সঠিকভাবে দিন'),
    body('paymentMethod').optional({ nullable: true }).isIn(['bkash', 'nagad', 'rocket', 'cash']).withMessage('পেমেন্ট মাধ্যম সঠিক নয়'),
    body('familyMembers').optional({ nullable: true }).isInt({ min: 0, max: 50 }).withMessage('ফ্যামিলি সদস্য সংখ্যা সঠিক নয়'),
    body('guests').optional({ nullable: true }).isArray({ max: 50 }).withMessage('অংশগ্রহণকারীর তালিকা সঠিক নয়'),
    body('donation').optional({ nullable: true }).isInt({ min: 0 }).withMessage('অনুদানের পরিমাণ সঠিক নয়'),
    body('amount').optional({ nullable: true }).isInt({ min: 0 }).withMessage('জমা টাকার পরিমাণ সঠিক নয়'),
    body('tshirtSize').optional({ nullable: true }).isIn(['', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL']).withMessage('টি-শার্ট সাইজ সঠিক নয়'),
  ],
  validate,
  ctrl.createOffline
);

// Moderator / Admin
router.get('/', protect, atLeast('moderator'), ctrl.list);
router.get('/:id', protect, atLeast('moderator'), ctrl.getOne);
router.patch('/:id/approve', protect, atLeast('moderator'), ctrl.approve);
router.patch('/:id/reject', protect, atLeast('moderator'), ctrl.reject);

module.exports = router;
