const router = require('express').Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const ctrl = require('../controllers/upload.controller');

// Authenticated single-image upload → { url }
router.post('/', protect, upload.single('image'), ctrl.uploadImage);

module.exports = router;
