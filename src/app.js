const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const logger = require('./config/logger');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.set('trust proxy', 1); // behind Nginx

// ── Security headers ──────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow serving uploads to the frontend
  })
);

// ── CORS ──────────────────────────────────────────────────
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('CORS: origin not allowed'));
    },
    credentials: true,
  })
);

// ── Body parsing & cookies ────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Sanitization & hardening ──────────────────────────────
app.use(mongoSanitize());
app.use(hpp());
app.use(compression());

// ── Logging ───────────────────────────────────────────────
// Skip the SSE stream: its URL carries a ?token= we don't want written to logs.
app.use(
  morgan(env.isProd ? 'combined' : 'dev', {
    stream: logger.stream,
    skip: (req) => req.originalUrl.startsWith('/api/feed/notifications/stream'),
  })
);

// ── Rate limiting (API) ───────────────────────────────────
const limiter = rateLimit({
  windowMs: env.rateLimit.windowMin * 60 * 1000,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  // The SSE stream is a single long-lived connection that auto-reconnects; don't
  // let it (or its reconnects) drain a shared-IP request budget.
  skip: (req) => req.originalUrl.startsWith('/api/feed/notifications/stream'),
  message: { success: false, message: 'অনেক বেশি অনুরোধ — কিছুক্ষণ পর আবার চেষ্টা করুন' },
});
app.use('/api', limiter);

// ── No caching for the live API ───────────────────────────
// Admin lists (registrations, members), settings, stats etc. must always be
// fresh — otherwise a browser can serve a stale (e.g. empty) cached response.
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// ── Static uploads ────────────────────────────────────────
app.use('/uploads', express.static(path.resolve(__dirname, '../', env.uploadDir)));

// ── API routes ────────────────────────────────────────────
app.use('/api', routes);

// ── 404 + error handling ──────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
