const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  try {
    console.log('Running migrations (SQL file)...');
    const fs = require('fs');
    const path = require('path');
    const sql = fs.readFileSync(path.join(__dirname, 'migrations', '001_create_tables.sql'), 'utf8');
    await pool.query(sql);

    console.log('Seeding roles and admin user...');
    const { rows } = await pool.query("SELECT * FROM roles WHERE name IN ('ADMIN','CUSTOMER')");
    if (rows.length === 0) {
      await pool.query("INSERT INTO roles (name, description) VALUES ($1, $2), ($3, $4)", ['ADMIN','Administrator','CUSTOMER','Customer']);
    }

    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const adminPass = process.env.SEED_ADMIN_PASSWORD || 'AdminPass123';
    const admin = await pool.query('SELECT * FROM users WHERE email = $1', [adminEmail]);
    if (admin.rows.length === 0) {
      const roleRes = await pool.query('SELECT id FROM roles WHERE name = $1', ['ADMIN']);
      const roleId = roleRes.rows[0].id;
      const hash = await bcrypt.hash(adminPass, 10);
      await pool.query('INSERT INTO users (email, password_hash, role_id, full_name) VALUES ($1, $2, $3, $4)', [adminEmail, hash, roleId, 'Administrator']);
      console.log(`Created admin user: ${adminEmail} / ${adminPass}`);
    } else {
      console.log('Admin user already exists.');
    }

    const products = [
      ['NexaBook Air 14', 'Lightweight laptop for focused work and everyday creation.', 74999, 'Electronics', 18],
      ['Orbit ANC Headphones', 'Comfortable wireless headphones with adaptive noise control.', 12999, 'Audio', 42],
      ['Halo Desk Lamp', 'Warm, adjustable light for your home office or studio.', 3499, 'Workspace', 26],
      ['Terra Everyday Backpack', 'Weather-resistant carry with a protected laptop sleeve.', 5999, 'Travel', 31],
      ['Arc Mechanical Keyboard', 'Tactile low-profile keys with a clean aluminium frame.', 8999, 'Workspace', 14],
      ['Pulse Smart Bottle', 'Temperature display and hydration reminders in a durable bottle.', 2499, 'Lifestyle', 55]
    ];
    for (const product of products) {
      await pool.query('INSERT INTO products (name, description, price, category, stock_quantity) SELECT $1::varchar, $2::text, $3::numeric, $4::varchar, $5::integer WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = $1::varchar)', product);
    }
    console.log(`Seeded ${products.length} catalog products.`);

    console.log('Seed complete.');
  } catch (err) {
    console.error('Seed error', err);
  } finally {
    await pool.end();
  }
}

if (require.main === module) seed();
