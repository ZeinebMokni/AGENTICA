// db-marches5.js — run once (safe to run again): node db-marches5.js
// Use case 2, stage 5: a procurement profile for each account. Adds one column; deletes nothing.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

(async () => {
  const db = await mysql.createConnection({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'afi_dashboard' });
  const [found] = await db.query("SHOW COLUMNS FROM users LIKE 'market_profile'");
  if (!found.length) {
    // new accounts can only read; the agents who already exist stay in charge
    await db.query("ALTER TABLE users ADD COLUMN market_profile ENUM('reader','editor','responsible') NOT NULL DEFAULT 'reader'");
    await db.query("UPDATE users SET market_profile = 'responsible' WHERE role = 'agent'");
  }
  const [rows] = await db.query("SELECT market_profile, COUNT(*) AS n FROM users WHERE role = 'agent' GROUP BY market_profile");
  console.log(JSON.stringify(rows));
  await db.end();
})().catch(err => { console.error(err.message); process.exit(1); });
