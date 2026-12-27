const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const ctrl = require('../controllers/settings.controller');

router.get('/', ctrl.get); // public — frontend reads site config
router.put('/', protect, atLeast('admin'), ctrl.update);

module.exports = router;
