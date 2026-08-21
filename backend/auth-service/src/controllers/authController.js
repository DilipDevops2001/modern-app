const { validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userModel = require('../models/userModel');
const { hashPassword, comparePassword } = require('../utils/hash');
const logger = require('../utils/logger');

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, fullName, role } = req.body;
    const existing = await userModel.getUserByEmail(email);
    if (existing) return res.status(409).json({ message: 'User already exists' });

    const roleId = await userModel.getRoleIdByName(role || 'CUSTOMER');
    const passwordHash = await hashPassword(password);
    const user = await userModel.createUser({ email, passwordHash, roleId, fullName });
    logger.log(req, 'info', 'User registered', { userId: user.id });
    return res.status(201).json({ id: user.id, email: user.email, fullName: user.full_name });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await userModel.getUserByEmail(email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await comparePassword(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
    logger.log(req, 'info', 'User logged in', { userId: user.id });
    return res.json({ token, expiresIn: config.jwtExpiresIn });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
