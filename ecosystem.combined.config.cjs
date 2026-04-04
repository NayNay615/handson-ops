// Combined ecosystem file for running both HandsOn and Ops Dashboard
// Usage: pm2 start ecosystem.combined.config.cjs

module.exports = {
  apps: [
    // HandsOn main application
    {
      name: 'handson',
      script: 'build/index.js',
      cwd: '/Users/iris/handson',
      env: {
        PORT: 3000,
        NODE_ENV: 'production',
        DATA_DIR: '/Users/iris/handson-data',
        OPS_DASHBOARD_URL: 'http://localhost:5180',
      },
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      watch: false,
      max_memory_restart: '512M',
    },
    // Ops Dashboard
    {
      name: 'handson-ops',
      script: 'build/index.js',
      cwd: '/Users/iris/handson/handson-ops',
      env: {
        PORT: 5180,
        HOST: '0.0.0.0',
        NODE_ENV: 'production',
      },
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      max_memory_restart: '256M',
    },
    // Cloudflare Tunnel
    {
      name: 'cloudflare-tunnel',
      script: 'cloudflared',
      args: 'tunnel run handson',
      autorestart: true,
      max_restarts: 10,
    },
  ],
};
