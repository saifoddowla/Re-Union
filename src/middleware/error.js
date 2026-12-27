const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');
const env = require('../config/env');

// 404 handler for unmatched routes.
const notFound = (req, res, next) => next(ApiError.notFound(`রুট খুঁজে পাওয়া যায়নি: ${req.originalUrl}`));

// Centralized error handler.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Mongoose: bad ObjectId
  if (err.name === 'CastError') error = ApiError.badRequest('অবৈধ আইডি');
  // Mongoose: duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'মান';
    error = ApiError.conflict(`এই ${field} ইতিমধ্যে ব্যবহৃত হয়েছে`);
  }
  // Mongoose: schema validation
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    error = ApiError.badRequest('তথ্য যাচাইয়ে ত্রুটি', details);
  }

  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational || statusCode < 500;

  if (!isOperational) logger.error(err.stack || err.message);

  res.status(statusCode).json({
    success: false,
    message: error.message || 'সার্ভারে অভ্যন্তরীণ ত্রুটি ঘটেছে',
    ...(error.details ? { errors: error.details } : {}),
    ...(env.isProd ? {} : { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
