const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  refreshCookieOptions,
} = require('../utils/token');

const issueTokens = (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  return { accessToken: signAccessToken(payload), refreshToken: signRefreshToken(payload) };
};

// POST /api/auth/login  { mobile, password }
// `mobile` is really an identifier: a BD mobile number OR an email address. Email
// login lets the hidden owner sign in with the email the site owner registered.
exports.login = asyncHandler(async (req, res) => {
  const { mobile, password } = req.body;
  const identifier = (mobile || '').toString().trim();

  let user = null;
  if (identifier.includes('@')) {
    // Email is NOT unique in the schema, so more than one account can share an
    // address (e.g. a stray demo member holding the owner's email). Match on the
    // account whose password actually verifies — this lets the owner log in by
    // email regardless of any duplicate, without leaking which accounts exist.
    const candidates = await User.find({ email: identifier.toLowerCase() }).select('+password');
    for (const c of candidates) {
      // eslint-disable-next-line no-await-in-loop
      if (await c.comparePassword(password)) { user = c; break; }
    }
  } else {
    const found = await User.findOne({ mobile: identifier }).select('+password');
    if (found && (await found.comparePassword(password))) user = found;
  }

  if (!user) throw ApiError.unauthorized('মোবাইল নম্বর/ইমেইল বা পাসওয়ার্ড সঠিক নয়');
  if (user.status === 'blocked') throw ApiError.forbidden('আপনার অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে');

  user.lastLoginAt = new Date();
  await user.save();

  const { accessToken, refreshToken } = issueTokens(user);
  res.cookie('refreshToken', refreshToken, refreshCookieOptions);
  res.json({ success: true, accessToken, user: user.toPublic() });
});

// POST /api/auth/refresh  (reads httpOnly cookie)
exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw ApiError.unauthorized('সেশন পাওয়া যায়নি');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (_) {
    throw ApiError.unauthorized('সেশনের মেয়াদ শেষ');
  }
  const user = await User.findById(decoded.sub);
  if (!user || user.status === 'blocked') throw ApiError.unauthorized('অ্যাকাউন্ট সক্রিয় নয়');

  const { accessToken, refreshToken } = issueTokens(user);
  res.cookie('refreshToken', refreshToken, refreshCookieOptions);
  res.json({ success: true, accessToken, user: user.toPublic() });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken', { ...refreshCookieOptions, maxAge: 0 });
  res.json({ success: true, message: 'লগআউট সম্পন্ন হয়েছে' });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PATCH /api/auth/change-password  { currentPassword, newPassword }
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('বর্তমান পাসওয়ার্ড সঠিক নয়');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'পাসওয়ার্ড পরিবর্তন সম্পন্ন হয়েছে' });
});
