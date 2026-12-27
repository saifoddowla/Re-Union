const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const required = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length && process.env.NODE_ENV !== 'test') {
  // eslint-disable-next-line no-console
  console.error(`\n[config] Missing required env vars: ${missing.join(', ')}\n`);
  process.exit(1);
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: parseInt(process.env.PORT, 10) || 5000,
  clientOrigins: (process.env.CLIENT_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  mongoUri: process.env.MONGO_URI,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  },
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxUploadMb: parseInt(process.env.MAX_UPLOAD_MB, 10) || 5,
  eventDate: process.env.EVENT_DATE || '2026-07-19T10:00:00+06:00',
  registrationFee: parseInt(process.env.REGISTRATION_FEE, 10) || 1000,
  rateLimit: {
    windowMin: parseInt(process.env.RATE_LIMIT_WINDOW_MIN, 10) || 15,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,
  },
  // Blogging / social feed module — hidden until turned on.
  featureFeed: (process.env.FEATURE_FEED || 'off').toLowerCase() === 'on',

  // Hidden super-admin ("owner"). Provisioned from env on every boot and never
  // exposed through the admin panel. Set OWNER_MOBILE + OWNER_PASSWORD to enable
  // it; OWNER_EMAIL lets the owner also log in with an email address. Leave
  // OWNER_MOBILE empty to disable provisioning entirely.
  owner: {
    email: (process.env.OWNER_EMAIL || '').trim().toLowerCase(),
    mobile: (process.env.OWNER_MOBILE || '').trim(),
    password: process.env.OWNER_PASSWORD || '',
    name: process.env.OWNER_NAME || 'System Owner',
  },
};

module.exports = env;
