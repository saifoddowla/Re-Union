const express = require('express');
const crudRouter = require('./crudRouter');
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const content = require('../controllers/content.controller');

const router = express.Router();

// Sponsors / gallery / committee / timeline — public read, moderator+ write
router.use('/sponsors', crudRouter(content.sponsors, { writeRole: 'moderator', optionalAuthRead: true }));
router.use('/gallery', crudRouter(content.gallery, { writeRole: 'moderator' }));
// Featured YouTube videos (gallery page) — public read, moderator+ manage
router.use('/videos', crudRouter(content.videos, { writeRole: 'moderator', optionalAuthRead: true }));
// Leadership messages / বাণী (homepage) — public read, moderator+ manage
router.use('/leader-messages', crudRouter(content.leaderMessages, { writeRole: 'moderator', optionalAuthRead: true }));
router.use('/committee', crudRouter(content.committee, { writeRole: 'admin' }));
router.use('/timeline', crudRouter(content.timeline, { writeRole: 'admin' }));

// Notices — audience-aware read, moderator+ write
const noticeRouter = express.Router();
noticeRouter.get('/', require('../middleware/auth').optionalAuth, content.notices.list);
noticeRouter.post('/', protect, atLeast('moderator'), content.notices.create);
noticeRouter.put('/:id', protect, atLeast('moderator'), content.notices.update);
noticeRouter.delete('/:id', protect, atLeast('moderator'), content.notices.remove);
router.use('/notices', noticeRouter);

// Contact — public create, admin read/delete
const contactRouter = express.Router();
contactRouter.post('/', content.contact.create);
contactRouter.get('/', protect, atLeast('admin'), content.contact.list);
contactRouter.delete('/:id', protect, atLeast('admin'), content.contact.remove);
router.use('/contact', contactRouter);

// Subscribe (SMS updates) — public create, admin read/delete
const subscribeRouter = express.Router();
subscribeRouter.post('/', content.subscriber.create);
subscribeRouter.get('/', protect, atLeast('admin'), content.subscriber.list);
subscribeRouter.delete('/:id', protect, atLeast('admin'), content.subscriber.remove);
router.use('/subscribe', subscribeRouter);

module.exports = router;
