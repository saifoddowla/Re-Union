const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/auth.controller');

router.post(
  '/login',
  [
    body('mobile').matches(/^01[3-9]\d{8}$/).withMessage('সঠিক মোবাইল নম্বর দিন'),
    body('password').notEmpty().withMessage('পাসওয়ার্ড দিন'),
  ],
  validate,
  ctrl.login
);

router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.me);
router.patch(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('বর্তমান পাসওয়ার্ড দিন'),
    body('newPassword').isLength({ min: 6 }).withMessage('নতুন পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে'),
  ],
  validate,
  ctrl.changePassword
);

module.exports = router;
