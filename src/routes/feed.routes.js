const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth, protectSse } = require('../middleware/auth');
const feedFlag = require('../middleware/feedFlag');
const upload = require('../middleware/upload');
const { createPostLimiter, reactionLimiter, commentLimiter, reportLimiter } = require('../middleware/feedRateLimit');
const ctrl = require('../controllers/feed.controller');
const reactionCtrl = require('../controllers/reaction.controller');
const commentCtrl = require('../controllers/comment.controller');
const viewCtrl = require('../controllers/view.controller');
const reportCtrl = require('../controllers/feedReport.controller');
const notifCtrl = require('../controllers/notification.controller');

// Whole module is hidden (404) until FEATURE_FEED is on.
router.use(feedFlag);

// SSE stream authenticates via ?token= (EventSource can't send headers), so it
// must sit BEFORE the header-based `protect` guard below.
router.get('/notifications/stream', protectSse, notifCtrl.stream);

// ── Public reads ──────────────────────────────────────────
// Approved content is readable by ANYONE (visitor or member). optionalAuth only
// personalizes the response (myReaction, own pending posts, moderator fields).
const publicIdRule = [param('id').isMongoId().withMessage('সঠিক আইডি নয়')];
router.get('/posts', optionalAuth, ctrl.listFeed);
router.get('/posts/mine', protect, ctrl.listMine); // own posts — must precede /posts/:id
router.get('/posts/:id/comments', optionalAuth, publicIdRule, validate, commentCtrl.listComments);
router.get('/posts/:id', optionalAuth, publicIdRule, validate, ctrl.getPost);
router.get('/comments/:id/replies', optionalAuth, publicIdRule, validate, commentCtrl.listReplies);

// Everything below requires a logged-in member (write/engage/personal data).
router.use(protect);

// Shared validators
const bodyRules = [
  body('body').optional({ nullable: true }).isString().withMessage('লেখা সঠিক নয়').isLength({ max: 20000 }),
  body('media').optional({ nullable: true }).isArray({ max: 10 }).withMessage('সর্বোচ্চ ১০টি ছবি'),
  body('videoLinks').optional({ nullable: true }).isArray({ max: 5 }).withMessage('সর্বোচ্চ ৫টি ভিডিও লিংক'),
  body('visibility').optional().isIn(['community', 'public']).withMessage('ভিজিবিলিটি সঠিক নয়'),
];
const idRule = [param('id').isMongoId().withMessage('সঠিক আইডি নয়')];
const reactionBody = [body('type').isIn(reactionCtrl.REACTION_TYPES).withMessage('প্রতিক্রিয়ার ধরন সঠিক নয়')];
const setTarget = (t) => (req, res, next) => { req.targetType = t; next(); };
const commentBody = [
  body('body').isString().withMessage('মন্তব্য সঠিক নয়').isLength({ min: 1, max: 5000 }).withMessage('মন্তব্য ১–৫০০০ অক্ষরের হতে হবে'),
  body('parent').optional({ nullable: true }).isMongoId().withMessage('সঠিক প্যারেন্ট আইডি নয়'),
];

// Composer image upload → { url, width, height }
router.post('/uploads', upload.single('image'), ctrl.uploadImage);

// Post lifecycle
router.post('/posts', createPostLimiter, bodyRules, validate, ctrl.createPost);
router.patch('/posts/:id', idRule.concat(bodyRules), validate, ctrl.updatePost);
router.post('/posts/:id/submit', idRule, validate, ctrl.submitPost);
router.delete('/posts/:id', idRule, validate, ctrl.removePost);

// Reactions — posts & comments share one controller (target set per route).
router.put('/posts/:id/reaction', setTarget('Post'), reactionLimiter, idRule.concat(reactionBody), validate, reactionCtrl.react);
router.delete('/posts/:id/reaction', setTarget('Post'), reactionLimiter, idRule, validate, reactionCtrl.unreact);
router.get('/posts/:id/reactions', setTarget('Post'), idRule, validate, reactionCtrl.listReactors);

router.put('/comments/:id/reaction', setTarget('Comment'), reactionLimiter, idRule.concat(reactionBody), validate, reactionCtrl.react);
router.delete('/comments/:id/reaction', setTarget('Comment'), reactionLimiter, idRule, validate, reactionCtrl.unreact);
router.get('/comments/:id/reactions', setTarget('Comment'), idRule, validate, reactionCtrl.listReactors);

// Reports (member) — report a post or comment
router.post(
  '/reports',
  reportLimiter,
  [
    body('targetType').isIn(['Post', 'Comment']).withMessage('টার্গেটের ধরন সঠিক নয়'),
    body('targetId').isMongoId().withMessage('সঠিক আইডি নয়'),
    body('reason').isIn(reportCtrl.REASONS).withMessage('রিপোর্টের কারণ সঠিক নয়'),
    body('details').optional({ nullable: true }).isString().isLength({ max: 2000 }),
  ],
  validate,
  reportCtrl.createReport
);

// Notifications (polling)
router.get('/notifications', notifCtrl.list);
router.get('/notifications/unread-count', notifCtrl.unreadCount);
router.post('/notifications/read-all', notifCtrl.markAllRead);
router.post('/notifications/:id/read', idRule, validate, notifCtrl.markRead);
router.delete('/notifications/:id', idRule, validate, notifCtrl.remove);

// Who-viewed
router.post('/posts/:id/view', idRule, validate, viewCtrl.recordView);
router.get('/posts/:id/viewers', idRule, validate, viewCtrl.listViewers);

// Comments & replies (threaded, depth ≤ 3) — reads are public (declared above)
router.post('/posts/:id/comments', commentLimiter, idRule.concat(commentBody), validate, commentCtrl.createComment);
router.patch('/comments/:id', idRule.concat([body('body').isString().isLength({ min: 1, max: 5000 })]), validate, commentCtrl.updateComment);
router.delete('/comments/:id', idRule, validate, commentCtrl.removeComment);

module.exports = router;
