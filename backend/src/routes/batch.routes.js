const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const ctrl = require('../controllers/batch.controller');

// Public
router.get('/', ctrl.list);
router.get('/search', ctrl.searchMembers);
router.get('/:year', ctrl.getByYear);

// Admin
router.post('/', protect, atLeast('admin'), ctrl.create);
router.put('/:id', protect, atLeast('admin'), ctrl.update);
router.delete('/:id', protect, atLeast('admin'), ctrl.remove);

module.exports = router;
