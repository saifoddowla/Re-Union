// PM2 process configuration for production VPS deployment.
// Usage:  pm2 start ecosystem.config.js --env production
module.exports = {
  apps: [
    {
      name: 'biahs-reunion-api',
      script: 'src/server.js',
      instances: 'max', // cluster mode — one worker per CPU core
      exec_mode: 'cluster',
      max_memory_restart: '400M',
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      error_file: 'logs/pm2-error.log',
      out_file: 'logs/pm2-out.log',
      time: true,
    },
  ],
};
