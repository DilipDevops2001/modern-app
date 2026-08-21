const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({ connectionString: config.databaseUrl, max: 10 });
pool.on('error', error => console.error(JSON.stringify({ level: 'error', message: 'product_db_idle_error', error: error.message })));

module.exports = pool;
