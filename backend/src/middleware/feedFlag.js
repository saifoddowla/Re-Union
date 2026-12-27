const env = require('../config/env');
const ApiError = require('../utils/ApiError');

// Gate for the entire feed/blog module. While FEATURE_FEED is off the routes
// behave as if they do not exist (404) — no hint that a hidden module is present.
const feedFlag = (req, res, next) => {
  if (!env.featureFeed) return next(ApiError.notFound());
  next();
};

module.exports = feedFlag;
