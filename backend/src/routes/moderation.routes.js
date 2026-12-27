const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const feedFlag = require('../middleware/feedFlag');
const ctrl = require('../controllers/moderation.controller');

// Hidden while feature off; all actions require moderator+ (audit: admin).
router.use(feedFlag);
router.use(protect);
router.use(atLeast('moderator'));

const idRule = [param('id').isMongoId().withMessage('সঠিক আইডি নয়')];
const reasonRule = [body('reason').optional({ nullable: true }).isString().isLength({ max: 500 })];

// Queues & browsing
router.get('/queue', ctrl.queue);
router.get('/posts', [query('status').optional().isString(), query('q').optional().isString()], validate, ctrl.listPosts);
router.get('/posts/:id', idRule, validate, ctrl.getPost);

// Actions
router.post('/posts/:id/approve', idRule, validate, ctrl.approve);
router.post('/posts/:id/reject', idRule.concat(reasonRule), validate, ctrl.reject);
router.post('/posts/:id/hide', idRule.concat(reasonRule), validate, ctrl.hide);
router.post('/posts/:id/unhide', idRule, validate, ctrl.unhide);
router.post('/posts/:id/pin', idRule, validate, ctrl.pin);
router.post('/posts/:id/unpin', idRule, validate, ctrl.unpin);
router.post('/posts/:id/restore', idRule, validate, ctrl.restore);
router.delete('/posts/:id', idRule.concat(reasonRule), validate, ctrl.remove);

// Comment moderation
router.post('/comments/:id/hide', idRule.concat(reasonRule), validate, ctrl.hideComment);
router.post('/comments/:id/unhide', idRule, validate, ctrl.unhideComment);
router.post('/comments/:id/restore', idRule, validate, ctrl.restoreComment);
router.delete('/comments/:id', idRule.concat(reasonRule), validate, ctrl.removeCommentMod);

// Reports queue + resolution
router.get('/reports', [query('status').optional().isString()], validate, ctrl.listReports);
router.get('/reports/:id', idRule, validate, ctrl.getReport);
router.post('/reports/:id/resolve', idRule.concat([body('note').optional().isString().isLength({ max: 1000 })]), validate, ctrl.resolveReport);
router.post('/reports/:id/dismiss', idRule.concat([body('note').optional().isString().isLength({ max: 1000 })]), validate, ctrl.dismissReport);

// Audit log — admin only
router.get('/audit', atLeast('admin'), ctrl.auditLog);

module.exports = router;
