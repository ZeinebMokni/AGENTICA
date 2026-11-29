// db-marches.js — run once (safe to run again): node db-marches.js
// Use case 2, stage 1: ADDS five tables and INVENTED example data. Nothing existing is changed.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

const END = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
const TABLES = [
  `CREATE TABLE IF NOT EXISTS consultations (id INT AUTO_INCREMENT PRIMARY KEY, reference VARCHAR(30) NOT NULL UNIQUE, object VARCHAR(255) NOT NULL,
     nature ENUM('works','studies','supplies','services') NOT NULL, estimate_dt DECIMAL(14,3), planned_date DATE, published_date DATE, opening_date DATE,
     evaluation_sent_date DATE, status ENUM('planned','published','opened','evaluation','awarded','unsuccessful','not_programmed') NOT NULL DEFAULT 'planned',
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)${END}`,
  `CREATE TABLE IF NOT EXISTS contracts (id INT AUTO_INCREMENT PRIMARY KEY, consultation_id INT NOT NULL UNIQUE, holder VARCHAR(150) NOT NULL,
     amount_ht_dt DECIMAL(14,3) NOT NULL, duration_days INT NOT NULL, start_date DATE, penalty_divisor INT NOT NULL, progress_percent TINYINT NOT NULL DEFAULT 0,
     FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE)${END}`,
  `CREATE TABLE IF NOT EXISTS deadline_rules (code VARCHAR(30) PRIMARY KEY, label_fr VARCHAR(120) NOT NULL, label_ar VARCHAR(120) NOT NULL,
     base_field ENUM('opening_date','evaluation_sent_date') NOT NULL, offset_days INT NOT NULL, kind ENUM('legal','contractual','internal','to_confirm') NOT NULL,
     active TINYINT(1) NOT NULL DEFAULT 1)${END}`,
  `CREATE TABLE IF NOT EXISTS alerts (id INT AUTO_INCREMENT PRIMARY KEY, consultation_id INT NOT NULL, rule_code VARCHAR(30) NOT NULL, base_date DATE NOT NULL,
     due_date DATE NOT NULL, state ENUM('on_time','due_soon','late','done') NOT NULL, UNIQUE KEY one_alert (consultation_id, rule_code),
     FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE, FOREIGN KEY (rule_code) REFERENCES deadline_rules(code))${END}`,
  `CREATE TABLE IF NOT EXISTS audit_log (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT, action VARCHAR(60) NOT NULL, entity VARCHAR(40), entity_id INT,
     details TEXT, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)${END}`,
];
// offsets: J60/J90/J120 are counted from the day after opening (deduced from AFI's spreadsheet, to confirm)
const RULES = [
  ['J60', 'Validité des offres J60', 'صلوحية العروض ي60', 'opening_date', 61, 'to_confirm'],
  ['J90', 'Validité des offres J90', 'صلوحية العروض ي90', 'opening_date', 91, 'to_confirm'],
  ['J120_WARNING', 'Alerte 45 jours avant J120', 'تنبيه 45 يوما قبل ي120', 'opening_date', 76, 'internal'],
  ['J120', 'Fin de validité des offres J120', 'انتهاء صلوحية العروض ي120', 'opening_date', 121, 'to_confirm'],
  ['EVALUATION', 'Rapport d’évaluation (15 jours)', 'تقرير التقييم (15 يوما)', 'evaluation_sent_date', 15, 'internal'],
];
// invented examples, dated around 28/11/2026
const TENDERS = [
  ['EX-01/2026', 'Exemple : aménagement d’une zone industrielle', 'works', 2500000, '2026-10-01', '2026-10-05', '2026-11-10', '2026-11-12', 'evaluation'],
  ['EX-02/2026', 'Exemple : étude des réseaux d’assainissement', 'studies', 180000, '2026-07-01', '2026-07-06', '2026-08-10', '2026-08-12', 'evaluation'],
  ['EX-03/2026', 'Exemple : fourniture de 50 ordinateurs', 'supplies', 150000, '2026-04-15', '2026-04-20', '2026-06-01', '2026-06-03', 'evaluation'],
  ['EX-04/2026', 'Exemple : travaux d’éclairage public', 'works', 900000, '2026-01-10', '2026-01-12', '2026-02-20', '2026-02-22', 'awarded'],
  ['EX-05/2026', 'Exemple : gardiennage des locaux', 'services', 90000, '2026-11-01', null, null, null, 'planned'],
];

(async () => {
  const db = await mysql.createConnection({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'afi_dashboard' });
  for (const sql of TABLES) await db.query(sql);
  await db.query('INSERT IGNORE INTO deadline_rules (code, label_fr, label_ar, base_field, offset_days, kind) VALUES ?', [RULES]);
  await db.query(`INSERT IGNORE INTO consultations (reference, object, nature, estimate_dt, planned_date, published_date, opening_date, evaluation_sent_date, status) VALUES ?`, [TENDERS]);
  await db.query(`INSERT IGNORE INTO contracts (consultation_id, holder, amount_ht_dt, duration_days, start_date, penalty_divisor, progress_percent)
    SELECT id, 'Entreprise Exemple', 850000, 360, '2026-04-05', 1000, 40 FROM consultations WHERE reference = 'EX-04/2026'`);
  const [[c]] = await db.query('SELECT (SELECT COUNT(*) FROM consultations) tenders, (SELECT COUNT(*) FROM contracts) contracts, (SELECT COUNT(*) FROM deadline_rules) rules');
  console.log(JSON.stringify(c));
  await db.end();
})().catch(err => { console.error(err.message); process.exit(1); });
