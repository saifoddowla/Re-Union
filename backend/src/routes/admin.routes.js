const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const users = require('../controllers/user.controller');
const reports = require('../controllers/report.controller');

router.use(protect);

// Dashboard summary — moderator & admin
router.get('/summary', atLeast('moderator'), reports.adminSummary);

// User management — admin
router.get('/users', atLeast('admin'), users.list);
router.post('/users', atLeast('admin'), users.create);
router.patch('/users/:id/role', atLeast('admin'), users.setRole);
router.patch('/users/:id/status', atLeast('admin'), users.setStatus);
router.patch('/users/:id', atLeast('admin'), users.update);
router.delete('/users/:id', atLeast('admin'), users.remove);

// Reports / export — admin
router.get('/reports/export', atLeast('admin'), reports.exportCsv);

// Feed moderation (posts approve/reject/hide/pin + audit) — hidden while feature off
router.use('/moderation', require('./moderation.routes'));

module.exports = router;
