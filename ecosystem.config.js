module.exports = {
  apps: [{
    name: 'sistem-qurban-alanwar',
    script: 'src/server.js',
    cwd: __dirname,
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '512M',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: 'data/pm2-error.log',
    out_file: 'data/pm2-out.log',
    merge_logs: true
  }]
};
