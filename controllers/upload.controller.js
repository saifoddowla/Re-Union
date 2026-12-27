const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// POST /api/uploads  (auth) — single image; returns its public URL.
// Used by member profile photo, gallery, committee, sponsor logo, etc.
exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('কোনো ফাইল আপলোড করা হয়নি');
  const url = `/uploads/${req.file.filename}`;
  res.status(201).json({ success: true, data: { url, filename: req.file.filename } });
});
