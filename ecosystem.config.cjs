module.exports = {
  apps: [
    {
      name: 'handson-ops',
      script: 'build/index.js',
      cwd: __dirname,
      env: {
        PORT: 5180,
        HOST: '0.0.0.0',
        NODE_ENV: 'production',
      },
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 2000,
      watch: false,
      max_memory_restart: '256M',
      error_file: 'logs/error.log',
      out_file: 'logs/out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
