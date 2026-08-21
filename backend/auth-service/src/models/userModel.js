const db = require('../db');

async function getUserByEmail(email) {
  const res = await db.query('SELECT u.id, u.email, u.password_hash, r.name as role FROM users u LEFT JOIN roles r ON u.role_id = r.id WHERE email = $1', [email]);
  return res.rows[0];
}

async function getUserById(id) {
  const res = await db.query('SELECT id, email, full_name FROM users WHERE id = $1', [id]);
  return res.rows[0];
}

async function createUser({ email, passwordHash, roleId, fullName }) {
  const res = await db.query('INSERT INTO users (email, password_hash, role_id, full_name) VALUES ($1, $2, $3, $4) RETURNING id, email, full_name', [email, passwordHash, roleId, fullName]);
  return res.rows[0];
}

async function getRoleIdByName(name) {
  const res = await db.query('SELECT id FROM roles WHERE name = $1', [name]);
  return res.rows[0] && res.rows[0].id;
}

module.exports = { getUserByEmail, createUser, getUserById, getRoleIdByName };
