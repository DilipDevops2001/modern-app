const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const correlation = require('./utils/correlation');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(correlation);
app.use(morgan('combined'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/ready', (req, res) => res.json({ ready: true }));

app.use('/api/v1/auth', rateLimit({ windowMs: 60*1000, max: 60 }), authRoutes);

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

module.exports = app;
