// marches-engine.js — deadline rules engine and fixed calculations. Plain arithmetic, no AI.
const DAY = 86400000;
const toTime = text => Date.parse(text + 'T00:00:00Z');
const addDays = (text, days) => new Date(toTime(text) + days * DAY).toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.round((toTime(to) - toTime(from)) / DAY);
const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
// working days: Saturdays, Sundays and the recorded public holidays are not counted
function addWorkingDays(text, days, holidays = new Set()) {
  let date = text, left = days;
  while (left > 0) {
    date = addDays(date, 1);
    const weekday = new Date(toTime(date)).getUTCDay();
    if (weekday !== 0 && weekday !== 6 && !holidays.has(date)) left -= 1;
  }
  return date;
}
const CLOSED = ['awarded', 'unsuccessful', 'not_programmed'];

// when is the step the rule watches already finished?
const isDone = {
  planned_date: t => Boolean(t.published_date),
  opening_date: t => CLOSED.includes(t.status),
  evaluation_sent_date: t => Boolean(t.evaluation_received_date) || CLOSED.includes(t.status),
  contract_start: t => t.progress_percent >= 100,
  commission_complete_date: t => Boolean(t.commission_opinion_date),
  works_received_date: t => Boolean(t.constated_date),
  supply_received_date: t => Boolean(t.constated_date),
  constated_date: t => Boolean(t.mandated_date),
  order_received_date: t => Boolean(t.paid_date),
  final_reception_date: t => Boolean(t.settlement_submitted_date),
  settlement_complete_date: t => Boolean(t.settlement_examined_date),
};

// one deadline for one subject (a tender or one of its statements) and one rule, or null
function deadline(subject, rule, now = today(), holidays = new Set()) {
  if (!rule.active || subject.status === 'not_programmed' || !isDone[rule.base_field]) return null;
  const base = subject[rule.base_field];
  if (!base) return null;
  const offset = rule.base_field === 'contract_start' ? subject.duration_days + rule.offset_days : rule.offset_days;
  const unit = rule.unit || 'calendar';
  const due = unit === 'working' ? addWorkingDays(base, offset, holidays) : addDays(base, offset);
  const left = daysBetween(now, due);
  const state = isDone[rule.base_field](subject) ? 'done' : left < 0 ? 'late' : left <= rule.warn_days ? 'due_soon' : 'on_time';
  return { consultation_id: subject.id, item_id: subject.item_id || 0, reference: subject.item_label ? `${subject.reference} · ${subject.item_label}` : subject.reference, object: subject.object,
    rule_code: rule.code, label_fr: rule.label_fr, label_ar: rule.label_ar, source_fr: rule.source_fr, source_ar: rule.source_ar, kind: rule.kind, unit,
    base_field: rule.base_field, base_date: base, offset_days: offset, due_date: due, days_left: left, state };
}

const day = (column, as = column.split('.').pop()) => `DATE_FORMAT(${column}, '%Y-%m-%d') AS ${as}`;
const TENDERS = `SELECT c.id, c.reference, c.object, c.status, k.duration_days, k.progress_percent,
  ${['c.planned_date', 'c.published_date', 'c.opening_date', 'c.evaluation_sent_date', 'c.evaluation_received_date', 'c.commission_complete_date', 'c.commission_opinion_date',
    'k.final_reception_date', 'k.settlement_submitted_date', 'k.settlement_complete_date', 'k.settlement_examined_date'].map(c => day(c)).join(', ')},
  ${day('k.start_date', 'contract_start')} FROM consultations c LEFT JOIN contracts k ON k.consultation_id = c.id`;
// article 101 gives one delay for works and another for supplies and services; none is stated here for studies
const PAYMENTS = `SELECT c.id, c.reference, c.object, c.status, p.id AS item_id, p.label AS item_label,
  IF(c.nature = 'works', DATE_FORMAT(p.received_date, '%Y-%m-%d'), NULL) AS works_received_date,
  IF(c.nature IN ('supplies', 'services'), DATE_FORMAT(p.received_date, '%Y-%m-%d'), NULL) AS supply_received_date,
  ${['p.constated_date', 'p.mandated_date', 'p.order_received_date', 'p.paid_date'].map(c => day(c)).join(', ')}
  FROM payments p JOIN contracts k ON k.id = p.contract_id JOIN consultations c ON c.id = k.consultation_id`;

// recalculates every deadline; a date that changes is kept in alert_history
async function refresh(db) {
  const [tenders] = await db.query(TENDERS);
  const [payments] = await db.query(PAYMENTS);
  const [rules] = await db.query('SELECT * FROM deadline_rules');
  const [days] = await db.query(`SELECT ${day('day')} FROM holidays`);
  const holidays = new Set(days.map(d => d.day));
  const found = [...tenders, ...payments].flatMap(s => rules.map(r => deadline(s, r, today(), holidays))).filter(Boolean);
  const link = await db.getConnection();
  try {
    await link.beginTransaction();
    const [old] = await link.query(`SELECT consultation_id, rule_code, item_id, ${day('base_date')}, ${day('due_date')} FROM alerts`);
    const now = new Map(found.map(a => [`${a.consultation_id}|${a.rule_code}|${a.item_id}`, a.due_date]));
    const replaced = old.filter(o => now.get(`${o.consultation_id}|${o.rule_code}|${o.item_id}`) !== o.due_date);
    if (replaced.length) await link.query('INSERT INTO alert_history (consultation_id, rule_code, item_id, base_date, due_date) VALUES ?',
      [replaced.map(o => [o.consultation_id, o.rule_code, o.item_id, o.base_date, o.due_date])]);
    await link.query('DELETE FROM alerts');
    if (found.length) await link.query('INSERT INTO alerts (consultation_id, rule_code, item_id, base_date, due_date, state) VALUES ?',
      [found.map(a => [a.consultation_id, a.rule_code, a.item_id, a.base_date, a.due_date, a.state])]);
    await link.commit();
  } catch (err) {
    await link.rollback();
    throw err;
  } finally {
    link.release();
  }
  return found.sort((a, b) => a.days_left - b.days_left);
}
// two refreshes never run at the same time
let queue = Promise.resolve();
const recalculate = db => {
  const run = queue.then(() => refresh(db));
  queue = run.catch(() => {});
  return run;
};

// Late penalty (AFI clause): amount without VAT x rate x days late, never above 5% of the final amount without VAT.
function penalty(amount, divisor, days) {
  const round = value => Math.round(value * 1000) / 1000;
  const raw = round(amount * days / divisor);
  const cap = round(amount * 0.05);
  return { amount, divisor, days, raw, cap, due: Math.min(raw, cap), capped: raw > cap };
}

// Article 50: estimated value including tax, by type of order (bounds included)
const ARTICLE50 = { works: [200000, 500000], it: [100000, 200000], goods: [100000, 300000], studies: [50000, 100000] };
function article50(category, amount) {
  const [min, max] = ARTICLE50[category];
  return { category, amount, min, max, result: amount < min ? 'below' : amount > max ? 'above' : 'within' };
}

module.exports = { addDays, addWorkingDays, article50, ARTICLE50, daysBetween, deadline, penalty, recalculate, today };
