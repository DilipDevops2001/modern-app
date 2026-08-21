const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

module.exports = {
  port: process.env.AUTH_SERVICE_PORT || 3001,
  jwtSecret: process.env.JWT_SECRET || 'change-me-later',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  databaseUrl: process.env.DATABASE_URL || `postgresql://${process.env.POSTGRES_USER || 'appuser'}:${process.env.POSTGRES_PASSWORD || 'localpassword'}@${process.env.POSTGRES_HOST || 'localhost'}:${process.env.POSTGRES_PORT || 5432}/${process.env.POSTGRES_DB || 'microservices'}`
};
