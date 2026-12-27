const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const { ensureOwner } = require('./utils/ensureOwner');

(async () => {
  await connectDB();
  // Provision the hidden super-admin from env (no-op if OWNER_MOBILE is unset).
  try {
    await ensureOwner();
  } catch (err) {
    logger.error(`[ensureOwner] failed: ${err.message}`);
  }
  const server = app.listen(env.port, () =>
    logger.info(`🚀 BIAHS Reunion API running on port ${env.port} [${env.nodeEnv}]`)
  );

  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };
  ['SIGTERM', 'SIGINT'].forEach((sig) => process.on(sig, () => shutdown(sig)));

  process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
  });
})();
