const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const routes = require('./routes');
const db = require('./db');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'product-service' }));
app.get('/ready', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ ready: true }); }
  catch { res.status(503).json({ ready: false }); }
});
app.use('/api/v1/products', rateLimit({ windowMs: 60 * 1000, max: 120 }), routes);
app.use((error, req, res, next) => {
  console.error(JSON.stringify({ level: 'error', message: error.message, path: req.path }));
  res.status(500).json({ success: false, code: 'INTERNAL_ERROR', message: 'The catalog is temporarily unavailable.' });
});
module.exports = app;
