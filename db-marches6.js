// db-marches6.js — run once (safe to run again): node db-marches6.js
// Case 2 corrections, from "CC_AFI_assistant AI vérifiée". Adds columns, tables and rules; deletes no data.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');
const END = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

const STEPS = [
  "ALTER TABLE deadline_rules MODIFY base_field VARCHAR(40) NOT NULL",
  "ALTER TABLE deadline_rules ADD COLUMN IF NOT EXISTS note_reference VARCHAR(100) NULL",
  "ALTER TABLE deadline_rules ADD COLUMN IF NOT EXISTS note_date DATE NULL",
  'ALTER TABLE consultations ADD COLUMN IF NOT EXISTS commission_complete_date DATE NULL, ADD COLUMN IF NOT EXISTS commission_opinion_date DATE NULL',
  `ALTER TABLE contracts ADD COLUMN IF NOT EXISTS final_reception_date DATE NULL, ADD COLUMN IF NOT EXISTS settlement_submitted_date DATE NULL,
     ADD COLUMN IF NOT EXISTS settlement_complete_date DATE NULL, ADD COLUMN IF NOT EXISTS settlement_examined_date DATE NULL`,
  `CREATE TABLE IF NOT EXISTS payments (id INT AUTO_INCREMENT PRIMARY KEY, contract_id INT NOT NULL, label VARCHAR(100) NOT NULL, amount_dt DECIMAL(14,3),
     received_date DATE NOT NULL, constated_date DATE, mandated_date DATE, order_received_date DATE, paid_date DATE,
     FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE)${END}`,
  `CREATE TABLE IF NOT EXISTS holidays (day DATE PRIMARY KEY, label VARCHAR(100))${END}`,
  `CREATE TABLE IF NOT EXISTS alert_history (id INT AUTO_INCREMENT PRIMARY KEY, consultation_id INT NOT NULL, rule_code VARCHAR(30) NOT NULL, item_id INT NOT NULL DEFAULT 0,
     base_date DATE NOT NULL, due_date DATE NOT NULL, replaced_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)${END}`,
  'ALTER TABLE alerts ADD COLUMN IF NOT EXISTS item_id INT NOT NULL DEFAULT 0',
];
// legal delays as written in the AFI specification: to verify against the official gazette (JORT)
const SOURCE = a => [`Décret n° 2014-1039, art. ${a} (d’après le cahier des charges ; à vérifier au JORT)`, `الأمر عدد 1039 لسنة 2014، الفصل ${a} (للتثبت بالرائد الرسمي)`];
const RULES = [
  ['ART72', 'Avis de la commission de contrôle (20 jours)', 'رأي لجنة المراقبة (20 يوما)', 'commission_complete_date', 20, 5, 72],
  ['ART101_TRAVAUX', 'Constatation du décompte de travaux (8 jours)', 'معاينة كشف الأشغال (8 أيام)', 'works_received_date', 8, 3, 101],
  ['ART101_FOURN', 'Constatation fournitures et services (15 jours)', 'معاينة التزود والخدمات (15 يوما)', 'supply_received_date', 15, 5, 101],
  ['ART103_MANDAT', 'Mandatement (30 jours)', 'إصدار أمر الدفع (30 يوما)', 'constated_date', 30, 10, 103],
  ['ART103_PAIEMENT', 'Paiement (15 jours)', 'الخلاص (15 يوما)', 'order_received_date', 15, 5, 103],
  ['ART104_SOUMISSION', 'Règlement définitif : soumission (90 jours)', 'الختم النهائي: العرض (90 يوما)', 'final_reception_date', 90, 30, 104],
  ['ART104_EXAMEN', 'Règlement définitif : examen (20 jours)', 'الختم النهائي: الدرس (20 يوما)', 'settlement_complete_date', 20, 5, 104],
];

(async () => {
  const db = await mysql.createConnection({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'afi_dashboard' });
  const [first] = await db.query("SHOW COLUMNS FROM deadline_rules LIKE 'unit'");
  for (const sql of STEPS) await db.query(sql);
  const [keys] = await db.query("SHOW INDEX FROM alerts WHERE Key_name = 'one_alert_item'");
  if (!keys.length) await db.query('ALTER TABLE alerts ADD UNIQUE KEY one_alert_item (consultation_id, rule_code, item_id), DROP INDEX one_alert');
  if (!first.length) {
    await db.query("ALTER TABLE deadline_rules ADD COLUMN unit ENUM('calendar','working') NOT NULL DEFAULT 'calendar'");
    // the 15 days are WORKING days, and stay off until the Director General's note is recorded
    await db.query(`UPDATE deadline_rules SET unit = 'working', active = 0, kind = 'internal', label_fr = 'Rapport d’évaluation (15 jours ouvrables)', label_ar = 'تقرير التقييم (15 يوم عمل)',
      source_fr = 'Note de la Direction Générale à verser et valider', source_ar = 'مذكرة الإدارة العامة للتأكيد' WHERE code = 'EVALUATION'`);
  }
  for (const [code, fr, ar, base, days, warn, article] of RULES) {
    await db.execute(`INSERT IGNORE INTO deadline_rules (code, label_fr, label_ar, base_field, offset_days, kind, warn_days, source_fr, source_ar)
      VALUES (?, ?, ?, ?, ?, 'legal', ?, ?, ?)`, [code, fr, ar, base, days, warn, ...SOURCE(article)]);
  }
  console.log('Done.');
  await db.end();
})().catch(err => { console.error(err.message); process.exit(1); });
