module.exports = {
  apps: [
    {
      name: 'new-product-monitor',
      script: '/workspace/projects/scripts/monitor-new-products.js',
      instances: 1,
      exec_mode: 'fork',
      cron_restart: '0 10 * * *',
      timezone: 'Asia/Shanghai',
      autorestart: false,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production'
      },
      error_file: '/tmp/new-product-monitor-error.log',
      out_file: '/tmp/new-product-monitor-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true
    }
  ]
};
