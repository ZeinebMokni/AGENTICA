// db-upgrade.js — run once (safe to run again): node db-upgrade.js
// Only ADDS tables and columns. Nothing is deleted or renamed.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

const TABLE = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
const STEPS = [
  // log-in and users
  'ALTER TABLE users ADD COLUMN IF NOT EXISTS active TINYINT(1) NOT NULL DEFAULT 1',
  // administrator
  `CREATE TABLE IF NOT EXISTS settings (id TINYINT PRIMARY KEY, data LONGTEXT NOT NULL CHECK (JSON_VALID(data)),
     updated_by INT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)${TABLE}`,
  `CREATE TABLE IF NOT EXISTS role_rights (role VARCHAR(20) NOT NULL, right_key VARCHAR(30) NOT NULL, PRIMARY KEY (role, right_key))${TABLE}`,
  // investor
  `CREATE TABLE IF NOT EXISTS projects (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, client_id INT NOT NULL,
     name VARCHAR(100) NOT NULL, activity VARCHAR(100), area VARCHAR(20), region VARCHAR(60), budget VARCHAR(20), jobs VARCHAR(20),
     investment VARCHAR(20), stage TINYINT NOT NULL DEFAULT 0, lot_key VARCHAR(50), compare_keys VARCHAR(120), chat LONGTEXT,
     updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     UNIQUE KEY user_project (user_id, client_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)${TABLE}`,
  `CREATE TABLE IF NOT EXISTS project_documents (project_id INT NOT NULL, doc_index TINYINT NOT NULL, PRIMARY KEY (project_id, doc_index),
     FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE)${TABLE}`,
  `CREATE TABLE IF NOT EXISTS favourites (project_id INT NOT NULL, lot_key VARCHAR(50) NOT NULL, reason VARCHAR(100), PRIMARY KEY (project_id, lot_key),
     FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE)${TABLE}`,
  `CREATE TABLE IF NOT EXISTS conversations (id INT AUTO_INCREMENT PRIMARY KEY, project_id INT NOT NULL, client_id BIGINT NOT NULL,
     date_label VARCHAR(30), title VARCHAR(120), seen VARCHAR(500), open_question VARCHAR(300),
     FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE)${TABLE}`,
  'ALTER TABLE requests ADD COLUMN IF NOT EXISTS project_id INT NULL',
  'ALTER TABLE requests ADD COLUMN IF NOT EXISTS reference VARCHAR(30) NULL',
  'ALTER TABLE requests ADD COLUMN IF NOT EXISTS lot_label VARCHAR(100) NULL',
  // visitor page and chat
  'ALTER TABLE dalila_logs ADD COLUMN IF NOT EXISTS user_id INT NULL',
  'ALTER TABLE dalila_logs ADD COLUMN IF NOT EXISTS comment VARCHAR(300) NULL',
  'ALTER TABLE dalila_logs ADD COLUMN IF NOT EXISTS understood TINYINT(1) NULL',
];

(async () => {
  const db = await mysql.createConnection({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'afi_dashboard' });
  for (const sql of STEPS) await db.query(sql);
  console.log(`Done: ${STEPS.length} steps.`);
  await db.end();
})().catch(err => { console.error(err.message); process.exit(1); });
