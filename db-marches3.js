// db-marches3.js — run once (safe to run again): node db-marches3.js
// Use case 2, stage 3: each rule gets its origin and warning delay. Adds columns and two rules; deletes nothing.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

const STEPS = [
  'ALTER TABLE consultations ADD COLUMN IF NOT EXISTS evaluation_received_date DATE NULL AFTER evaluation_sent_date',
  `ALTER TABLE deadline_rules MODIFY base_field ENUM('opening_date','evaluation_sent_date','planned_date','contract_start') NOT NULL`,
  'ALTER TABLE deadline_rules ADD COLUMN IF NOT EXISTS warn_days INT NOT NULL DEFAULT 15',
  'ALTER TABLE deadline_rules ADD COLUMN IF NOT EXISTS source_fr VARCHAR(200) NULL',
  'ALTER TABLE deadline_rules ADD COLUMN IF NOT EXISTS source_ar VARCHAR(200) NULL',
  `INSERT IGNORE INTO deadline_rules (code, label_fr, label_ar, base_field, offset_days, kind, warn_days) VALUES
     ('PUBLICATION', 'Publication prévue au plan annuel', 'النشر المبرمج بالمخطط السنوي', 'planned_date', 0, 'internal', 15),
     ('EXECUTION', 'Fin du délai contractuel d’exécution', 'انتهاء آجال الإنجاز التعاقدية', 'contract_start', 0, 'contractual', 30)`,
  // the 45-day warning is now the warning delay of J120, so it is not a second alert
  `UPDATE deadline_rules SET active = 0 WHERE code = 'J120_WARNING'`,
  `UPDATE deadline_rules SET warn_days = 45 WHERE code = 'J120' AND source_fr IS NULL`,
];
const SOURCES = {
  J60: ['Tableau de suivi des appels d’offres de l’AFI (point de départ à confirmer)', 'جدول متابعة طلبات العروض بالوكالة (نقطة البداية للتأكيد)'],
  J90: ['Tableau de suivi des appels d’offres de l’AFI (point de départ à confirmer)', 'جدول متابعة طلبات العروض بالوكالة (نقطة البداية للتأكيد)'],
  J120: ['Cahier des besoins §3.4 et tableau de suivi de l’AFI (point de départ à confirmer)', 'كراس الحاجيات §3.4 وجدول متابعة الوكالة (نقطة البداية للتأكيد)'],
  J120_WARNING: ['Tableau de suivi de l’AFI (J120 − 45 jours)', 'جدول متابعة الوكالة'],
  EVALUATION: ['Note interne de la Direction Générale (Cahier des besoins §3.4)', 'مذكرة داخلية للإدارة العامة'],
  PUBLICATION: ['Plan prévisionnel annuel de l’AFI', 'المخطط التقديري السنوي للوكالة'],
  EXECUTION: ['Contrat : date de début + durée', 'العقد: تاريخ البداية + المدة'],
};

(async () => {
  const db = await mysql.createConnection({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'afi_dashboard' });
  for (const sql of STEPS) await db.query(sql);
  for (const [code, [fr, ar]] of Object.entries(SOURCES)) await db.execute('UPDATE deadline_rules SET source_fr = ?, source_ar = ? WHERE code = ?', [fr, ar, code]);
  console.log('Done.');
  await db.end();
})().catch(err => { console.error(err.message); process.exit(1); });
