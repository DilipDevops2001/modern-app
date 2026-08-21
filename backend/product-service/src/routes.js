const express = require('express');
const { body, param } = require('express-validator');
const { validationResult } = require('express-validator');
const db = require('./db');
const { optionalAuth, requireAdmin } = require('./middleware/auth');

const router = express.Router();

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Check the product details.', errors: errors.array() });
  next();
}

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { search = '', category, minPrice, maxPrice, available, sort = 'newest', page = 1, limit = 12 } = req.query;
    const values = [];
    const where = [];
    if (search) { values.push(`%${search}%`); where.push(`(p.name ILIKE $${values.length} OR p.description ILIKE $${values.length})`); }
    if (category) { values.push(category); where.push(`p.category = $${values.length}`); }
    if (minPrice) { values.push(Number(minPrice)); where.push(`p.price >= $${values.length}`); }
    if (maxPrice) { values.push(Number(maxPrice)); where.push(`p.price <= $${values.length}`); }
    if (available === 'true') where.push('p.stock_quantity > 0');
    const order = sort === 'price_asc' ? 'p.price ASC' : sort === 'price_desc' ? 'p.price DESC' : 'p.created_at DESC';
    const pageSize = Math.min(Number(limit) || 12, 50);
    const offset = (Math.max(Number(page) || 1, 1) - 1) * pageSize;
    values.push(pageSize, offset);
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const result = await db.query(`SELECT p.id, p.name, p.description, p.price, p.category, p.stock_quantity, p.image_url, p.created_at FROM products p ${whereSql} ORDER BY ${order} LIMIT $${values.length - 1} OFFSET $${values.length}`, values);
    const count = await db.query(`SELECT COUNT(*)::int AS total FROM products p ${whereSql}`, values.slice(0, values.length - 2));
    res.json({ success: true, data: result.rows, pagination: { page: Number(page) || 1, limit: pageSize, total: count.rows[0].total } });
  } catch (error) { next(error); }
});

router.get('/:id', [param('id').isInt()], validate, async (req, res, next) => {
  try {
    const result = await db.query('SELECT id, name, description, price, category, stock_quantity, image_url, created_at FROM products WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, code: 'PRODUCT_NOT_FOUND', message: 'Product could not be found.' });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
});

router.post('/', [body('name').isLength({ min: 2 }), body('price').isFloat({ min: 0 }), body('stockQuantity').optional().isInt({ min: 0 })], validate, optionalAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, description = '', price, category = 'General', stockQuantity = 0, imageUrl = '' } = req.body;
    const result = await db.query('INSERT INTO products (name, description, price, category, stock_quantity, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [name, description, price, category, stockQuantity, imageUrl]);
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
});

module.exports = router;
