const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/member.controller');

router.use(protect); // all member routes require login

router.get('/profile', ctrl.profile);
router.patch('/profile', ctrl.updateProfile);
router.get('/qr-pass', ctrl.qrPass);
router.get('/my-batch', ctrl.myBatch);
router.get('/notices', ctrl.notices);

module.exports = router;
