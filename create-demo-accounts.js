// create-demo-accounts.js — run once: node create-demo-accounts.js
// Adds ONE agent and ONE investor test account to the users table. Existing accounts are never changed.
// The passwords are random and written to demo-accounts.private.txt (never served by server.js).
require('dotenv').config({ quiet: true });
const fs     = require('fs');
const crypto = require('crypto');
const mysql  = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function run() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'afi_dashboard',
  });
  const accounts = [['agent@afi.tn', 'Agent AFI (test)', 'agent'], ['investor@example.test', 'Investor (test)', 'promoter']];
  for (const [email, name, role] of accounts) {
    const [[found]] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (found) { console.log(`${email}: already exists, left unchanged`); continue; }
    const password = crypto.randomBytes(9).toString('base64url');
    await db.execute('INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
      [email, await bcrypt.hash(password, 10), name, role]);
    fs.appendFileSync('demo-accounts.private.txt', `${role}\t${email}\t${password}\n`);
    console.log(`${email}: created (${role}), password in demo-accounts.private.txt`);
  }
  await db.end();
}
run().catch(err => { console.error(err.message); process.exit(1); });
