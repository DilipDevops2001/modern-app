const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

module.exports = {
  port: process.env.PRODUCT_SERVICE_PORT || 3003,
  databaseUrl: process.env.DATABASE_URL || 'postgresql://appuser:localpassword@localhost:5433/microservices'
};
