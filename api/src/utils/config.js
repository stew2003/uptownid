const { config } = require('dotenv')

if (process.env.NODE_ENV !== 'prduction') {
  config()
}

module.exports = {
  prod: process.env.NODE_ENV === 'production',
  port: process.env.PORT || 8080,
  host: process.env.HOST || '0.0.0.0',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  mysql: {
    host: process.env.MYSQL_HOST_IP,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE
  },
  aws: {
    endpoint: process.env.AWS_ENDPOINT,
    key: process.env.AWS_KEY,
    secret: process.env.AWS_SECRET,
    cdn: process.env.CDN,
    bucket: process.env.BUCKET
  },
  stripe: {
    secret: process.env.STRIPE_SECRET,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET
  },
  shoe: {
    defaultWidth: process.env.DEFAULT_SHOE_WIDTH
  },
  basePaths: {
    option: 'option_icons',
    shoe: 'shoes',
    shadow: 'shadow',
    watermark: 'watermark',
    gallery: 'gallery',
    purchase: 'purchases'
  }
}
