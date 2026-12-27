const router = require('express').Router();

router.get('/health', (req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

router.use('/auth', require('./auth.routes'));
router.use('/settings', require('./settings.routes'));
router.use('/uploads', require('./upload.routes'));
router.use('/stats', require('./stats.routes'));
router.use('/registrations', require('./registration.routes'));
router.use('/batches', require('./batch.routes'));
router.use('/finance', require('./finance.routes'));
router.use('/member', require('./member.routes'));
router.use('/feed', require('./feed.routes'));
router.use('/event-vote', require('./vote.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/', require('./content.routes')); // sponsors, gallery, committee, timeline, notices, contact

module.exports = router;
