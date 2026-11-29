// marches-routes.js — use case 2: tenders (list, add, edit). AFI agents only; every change is recorded.
const engine = require('./marches-engine');
const NATURES = ['works', 'studies', 'supplies', 'services'];
const STATUSES = ['planned', 'published', 'opened', 'evaluation', 'awarded', 'unsuccessful', 'not_programmed'];
const DATES = ['planned_date', 'published_date', 'opening_date', 'evaluation_sent_date', 'evaluation_received_date', 'commission_complete_date', 'commission_opinion_date'];
const COLUMNS = ['reference', 'object', 'nature', 'estimate_dt', ...DATES, 'status'];

const realDate = text => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text + 'T00:00:00Z').toISOString().startsWith(text);

// returns { values } or { errors: { field: code } }
function check(body) {
  const errors = {};
  const text = (key, size) => String(body[key] ?? '').trim().slice(0, size);
  const values = { reference: text('reference', 30), object: text('object', 255), nature: text('nature', 20), status: text('status', 20) };
  if (!values.reference) errors.reference = 'required';
  if (!values.object) errors.object = 'required';
  if (!NATURES.includes(values.nature)) errors.nature = 'required';
  if (!STATUSES.includes(values.status)) errors.status = 'required';
  const estimate = text('estimate_dt', 20);
  values.estimate_dt = estimate === '' ? null : Number(estimate);
  if (values.estimate_dt !== null && !(values.estimate_dt >= 0 && values.estimate_dt < 1e11)) errors.estimate_dt = 'number';
  for (const key of DATES) {
    const date = text(key, 10);
    values[key] = date || null;
    if (date && !realDate(date)) errors[key] = 'date';
  }
  const { published_date: published, opening_date: opening, evaluation_sent_date: sent } = values;
  if (published && opening && opening < published) errors.opening_date = 'order';
  if (opening && sent && sent < opening) errors.evaluation_sent_date = 'order';
  if (values.commission_opinion_date && !(values.commission_complete_date && values.commission_opinion_date >= values.commission_complete_date)) errors.commission_opinion_date = 'order';
  const received = values.evaluation_received_date;
  if (received && (!sent || received < sent)) errors.evaluation_received_date = 'order';
  if (['opened', 'evaluation', 'awarded'].includes(values.status) && !opening) errors.opening_date = errors.opening_date || 'needed';
  return Object.keys(errors).length ? { errors } : { values };
}

module.exports = (app, db, auth) => {
  // an AFI agent, with the procurement profile read again on every request
  const agent = [auth, async (req, res, next) => {
    if (req.user.role !== 'agent') return res.status(403).json({ error: 'AFI agents only' });
    try {
      const [[row]] = await db.query('SELECT market_profile FROM users WHERE id = ?', [req.user.id]);
      req.profile = row?.market_profile || 'reader';
      next();
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  }];
  const only = (...profiles) => [...agent, (req, res, next) => profiles.includes(req.profile) ? next() : res.status(403).json({ error: 'Your profile does not allow this' })];
  const editor = only('editor', 'responsible'), responsible = only('responsible');
  const safe = run => async (req, res) => {
    try {
      await run(req, res);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ errors: { reference: 'used' } });
      console.error(err.message);
      res.status(500).json({ error: 'Server error' });
    }
  };
  const SELECT = `SELECT id, reference, object, nature, estimate_dt, status,
    ${DATES.map(d => `DATE_FORMAT(${d}, '%Y-%m-%d') AS ${d}`).join(', ')} FROM consultations`;
  const record = (link, user, action, id, details) => link.execute('INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?)',
    [user, action, 'consultation', id, JSON.stringify(details)]);

  // the change and its history line are saved together, or not at all
  async function transaction(work) {
    const link = await db.getConnection();
    try {
      await link.beginTransaction();
      const result = await work(link);
      await link.commit();
      return result;
    } catch (err) {
      await link.rollback();
      throw err;
    } finally {
      link.release();
    }
  }

  // ---------- profile, history and rights ----------
  app.get('/api/market/me', agent, (req, res) => res.json({ id: req.user.id, name: req.user.name, profile: req.profile }));

  // read only: nothing can be changed or erased from the application
  app.get('/api/history', agent, safe(async (req, res) => {
    const [rows] = await db.query(`SELECT a.action, a.entity, a.details, DATE_FORMAT(a.created_at, '%d/%m/%Y %H:%i') AS at, u.name, c.reference
      FROM audit_log a LEFT JOIN users u ON u.id = a.user_id LEFT JOIN consultations c ON a.entity = 'consultation' AND c.id = a.entity_id
      ORDER BY a.id DESC LIMIT 300`);
    res.json(rows);
  }));

  app.get('/api/market/users', responsible, safe(async (req, res) => {
    const [rows] = await db.query("SELECT id, name, email, market_profile AS profile, active FROM users WHERE role = 'agent' ORDER BY name");
    res.json(rows);
  }));
  app.put('/api/market/users/:id', responsible, safe(async (req, res) => {
    const id = Number(req.params.id) || 0, profile = req.body?.profile;
    if (!['reader', 'editor', 'responsible'].includes(profile)) return res.status(400).json({ error: 'Invalid' });
    if (id === req.user.id) return res.status(400).json({ error: 'You cannot change your own profile' });
    const found = await transaction(async link => {
      const [[before]] = await link.query("SELECT email, market_profile FROM users WHERE id = ? AND role = 'agent' FOR UPDATE", [id]);
      if (!before) return false;
      await link.execute('UPDATE users SET market_profile = ? WHERE id = ?', [profile, id]);
      await link.execute('INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, 'update', 'right', id, JSON.stringify({ account: before.email, profile: [before.market_profile, profile] })]);
      return true;
    });
    res.status(found ? 200 : 404).json(found ? { ok: true } : { error: 'Not found' });
  }));

  // ---------- Article 50 ----------
  app.post('/api/article50', agent, safe(async (req, res) => {
    const { category, amount } = req.body || {};
    if (!Object.hasOwn(engine.ARTICLE50, category) || !(Number.isFinite(amount) && amount >= 0 && amount < 1e11)) return res.status(400).json({ error: 'Invalid' });
    const result = engine.article50(category, amount);
    await record2(req.user.id, 'calculate', 'article50', null, result);
    res.json(result);
  }));

  // ---------- public holidays, for delays counted in working days ----------
  app.get('/api/holidays', agent, safe(async (req, res) => {
    const [rows] = await db.query("SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, label FROM holidays ORDER BY day");
    res.json(rows);
  }));
  app.put('/api/holidays/:day', responsible, safe(async (req, res) => {
    if (!realDate(req.params.day)) return res.status(400).json({ error: 'Invalid' });
    if (req.body?.remove) await db.execute('DELETE FROM holidays WHERE day = ?', [req.params.day]);
    else await db.execute('INSERT IGNORE INTO holidays (day, label) VALUES (?, ?)', [req.params.day, String(req.body?.label || '').slice(0, 100)]);
    await record2(req.user.id, 'update', 'holiday', null, { day: req.params.day, removed: Boolean(req.body?.remove) });
    res.json({ ok: true });
  }));

  // ---------- contract follow-up sheet and statements ----------
  const record2 = (user, action, entity, id, details) => db.execute('INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?)', [user, action, entity, id, JSON.stringify(details)]);
  const optionalDate = (body, key, errors) => {
    const text = String(body[key] || '');
    if (text && !realDate(text)) errors.push(key);
    return text || null;
  };
  const CONTRACT = ['holder', 'amount_ht_dt', 'duration_days', 'start_date', 'penalty_divisor', 'progress_percent', 'final_reception_date', 'settlement_submitted_date', 'settlement_complete_date', 'settlement_examined_date'];
  function contractValues(body) {
    const errors = [], whole = (key, min, max) => {
      const n = Number(body[key]);
      if (!(body[key] !== '' && Number.isInteger(n) && n >= min && n <= max)) errors.push(key);
      return n;
    };
    const values = { holder: String(body.holder || '').trim().slice(0, 150), amount_ht_dt: Number(body.amount_ht_dt), duration_days: whole('duration_days', 1, 36500),
      penalty_divisor: whole('penalty_divisor', 1, 100000), progress_percent: whole('progress_percent', 0, 100) };
    if (!values.holder) errors.push('holder');
    if (!(values.amount_ht_dt > 0 && values.amount_ht_dt < 1e11)) errors.push('amount_ht_dt');
    for (const key of CONTRACT.filter(k => k.endsWith('_date'))) values[key] = optionalDate(body, key, errors);
    return { values, errors };
  }
  app.post('/api/contracts', editor, safe(async (req, res) => {
    const { values, errors } = contractValues(req.body || {});
    const [[tender]] = await db.query("SELECT id FROM consultations WHERE id = ? AND status = 'awarded'", [Number(req.body?.consultation_id) || 0]);
    if (errors.length || !tender) return res.status(400).json({ error: 'Invalid' });
    const [[existing]] = await db.query('SELECT id FROM contracts WHERE consultation_id = ?', [tender.id]);
    if (existing) return res.status(400).json({ error: 'This tender already has a contract' });
    const [result] = await db.execute(`INSERT INTO contracts (consultation_id, ${CONTRACT.join(', ')}) VALUES (?, ${CONTRACT.map(() => '?').join(', ')})`, [tender.id, ...CONTRACT.map(c => values[c])]);
    await record2(req.user.id, 'create', 'contract', result.insertId, values);
    res.status(201).json({ id: result.insertId });
  }));
  app.put('/api/contracts/:id', editor, safe(async (req, res) => {
    const { values, errors } = contractValues(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Invalid' });
    const id = Number(req.params.id) || 0;
    const [result] = await db.execute(`UPDATE contracts SET ${CONTRACT.map(c => c + ' = ?').join(', ')} WHERE id = ?`, [...CONTRACT.map(c => values[c]), id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Not found' });
    await record2(req.user.id, 'update', 'contract', id, values);
    res.json({ ok: true });
  }));

  const PAYMENT = ['label', 'amount_dt', 'received_date', 'constated_date', 'mandated_date', 'order_received_date', 'paid_date'];
  function paymentValues(body) {
    const errors = [], values = { label: String(body.label || '').trim().slice(0, 100), amount_dt: body.amount_dt === '' || body.amount_dt === undefined ? null : Number(body.amount_dt) };
    if (!values.label) errors.push('label');
    if (values.amount_dt !== null && !(values.amount_dt >= 0 && values.amount_dt < 1e11)) errors.push('amount_dt');
    for (const key of PAYMENT.slice(2)) values[key] = optionalDate(body, key, errors);
    if (!values.received_date) errors.push('received_date');
    return { values, errors };
  }
  app.get('/api/contracts/:id/payments', agent, safe(async (req, res) => {
    const [rows] = await db.query(`SELECT id, label, amount_dt, ${PAYMENT.slice(2).map(d => `DATE_FORMAT(${d}, '%Y-%m-%d') AS ${d}`).join(', ')} FROM payments WHERE contract_id = ? ORDER BY received_date, id`, [Number(req.params.id) || 0]);
    res.json(rows);
  }));
  app.post('/api/contracts/:id/payments', editor, safe(async (req, res) => {
    const { values, errors } = paymentValues(req.body || {});
    const [[contract]] = await db.query('SELECT id FROM contracts WHERE id = ?', [Number(req.params.id) || 0]);
    if (errors.length || !contract) return res.status(400).json({ error: 'Invalid' });
    const [result] = await db.execute(`INSERT INTO payments (contract_id, ${PAYMENT.join(', ')}) VALUES (?, ${PAYMENT.map(() => '?').join(', ')})`, [contract.id, ...PAYMENT.map(c => values[c])]);
    await record2(req.user.id, 'create', 'payment', result.insertId, values);
    res.status(201).json({ id: result.insertId });
  }));
  app.put('/api/payments/:id', editor, safe(async (req, res) => {
    const { values, errors } = paymentValues(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Invalid' });
    const id = Number(req.params.id) || 0;
    const [result] = await db.execute(`UPDATE payments SET ${PAYMENT.map(c => c + ' = ?').join(', ')} WHERE id = ?`, [...PAYMENT.map(c => values[c]), id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Not found' });
    await record2(req.user.id, 'update', 'payment', id, values);
    res.json({ ok: true });
  }));

  // ---------- deadlines and alerts ----------
  app.get('/api/alerts', agent, safe(async (req, res) => {
    res.json({ today: engine.today(), alerts: await engine.recalculate(db) });
  }));

  // contracts in execution: progress compared with the time already used
  async function contracts() {
    const [rows] = await db.query(`SELECT k.id, k.consultation_id, c.reference, c.object, k.holder, k.amount_ht_dt, k.duration_days, k.penalty_divisor, k.progress_percent,
      ${['final_reception_date', 'settlement_submitted_date', 'settlement_complete_date', 'settlement_examined_date'].map(d => `DATE_FORMAT(k.${d}, '%Y-%m-%d') AS ${d}`).join(', ')},
      DATE_FORMAT(k.start_date, '%Y-%m-%d') AS start_date FROM contracts k JOIN consultations c ON c.id = k.consultation_id ORDER BY c.reference`);
    const now = engine.today();
    return rows.map(k => {
      const end = k.start_date ? engine.addDays(k.start_date, k.duration_days) : null;
      const elapsed = k.start_date ? Math.max(0, Math.round(engine.daysBetween(k.start_date, now) * 100 / k.duration_days)) : null;
      const daysLate = end && k.progress_percent < 100 ? Math.max(0, engine.daysBetween(end, now)) : 0;
      return { ...k, amount_ht_dt: Number(k.amount_ht_dt), end_date: end, elapsed_percent: elapsed, gap: elapsed === null ? null : k.progress_percent - elapsed, days_late: daysLate };
    });
  }

  app.get('/api/contracts', agent, safe(async (req, res) => res.json(await contracts())));

  app.get('/api/dashboard', agent, safe(async (req, res) => {
    const alerts = await engine.recalculate(db);
    const [byStatus] = await db.query('SELECT status, COUNT(*) AS count, SUM(estimate_dt) AS estimate FROM consultations GROUP BY status');
    const [planning] = await db.query(`SELECT reference, DATE_FORMAT(planned_date, '%Y-%m-%d') AS planned, DATE_FORMAT(published_date, '%Y-%m-%d') AS published
      FROM consultations WHERE planned_date IS NOT NULL AND status <> 'not_programmed' ORDER BY planned_date`);
    const now = engine.today();
    res.json({ today: now, byStatus: byStatus.map(r => ({ status: r.status, count: r.count, estimate: Number(r.estimate) || 0 })),
      planning: planning.map(p => ({ ...p, gap_days: engine.daysBetween(p.planned, p.published || now) })),
      contracts: await contracts(), alerts: alerts.filter(a => a.state !== 'done') });
  }));

  // indicative only: the authorised person checks and decides
  app.post('/api/penalty', agent, safe(async (req, res) => {
    const { amount, divisor, days, reference } = req.body || {};
    const ok = Number.isFinite(amount) && amount > 0 && amount < 1e11 && Number.isInteger(divisor) && divisor >= 1 && divisor <= 100000
      && Number.isInteger(days) && days >= 0 && days <= 36500;
    if (!ok) return res.status(400).json({ error: 'Invalid' });
    const result = engine.penalty(amount, divisor, days);
    await db.execute('INSERT INTO audit_log (user_id, action, entity, details) VALUES (?, ?, ?, ?)',
      [req.user.id, 'calculate', 'penalty', JSON.stringify({ reference: String(reference || '').slice(0, 30), ...result })]);
    res.json(result);
  }));

  // the file of one tender: its dates, deadlines and history
  app.get('/api/consultations/:id/file', agent, safe(async (req, res) => {
    const id = Number(req.params.id) || 0;
    const [[tender]] = await db.query(SELECT + ' WHERE id = ?', [id]);
    if (!tender) return res.status(404).json({ error: 'Not found' });
    const deadlines = (await engine.recalculate(db)).filter(a => a.consultation_id === id);
    await record(db, req.user.id, 'view', id, { reference: tender.reference });     // who opened the file
    const [history] = await db.query(`SELECT a.action, a.details, DATE_FORMAT(a.created_at, '%d/%m/%Y %H:%i') AS at, u.name
      FROM audit_log a LEFT JOIN users u ON u.id = a.user_id WHERE a.entity = 'consultation' AND a.action <> 'view' AND a.entity_id = ? ORDER BY a.id DESC`, [id]);
    res.json({ tender, deadlines, history });
  }));

  // the rules can be changed without touching the code
  app.get('/api/rules', agent, safe(async (req, res) => {
    const [rules] = await db.query("SELECT *, DATE_FORMAT(note_date, '%Y-%m-%d') AS note_date FROM deadline_rules WHERE code <> 'J120_WARNING' ORDER BY base_field, offset_days");
    res.json(rules);
  }));
  app.put('/api/rules/:code', responsible, safe(async (req, res) => {
    const whole = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;
    const { offset_days: offset, warn_days: warn, active } = req.body || {};
    const noteReference = String(req.body?.note_reference || '').trim().slice(0, 100), noteDate = String(req.body?.note_date || '');
    if (req.params.code === 'EVALUATION' && active === true && !(noteReference && realDate(noteDate))) {
      return res.status(400).json({ error: 'Record the reference and date of the note first' });
    }
    if (!whole(offset, 3650) || !whole(warn, 365) || typeof active !== 'boolean') return res.status(400).json({ error: 'Invalid' });
    const found = await transaction(async link => {
      const [[before]] = await link.query('SELECT offset_days, warn_days, active FROM deadline_rules WHERE code = ? FOR UPDATE', [req.params.code]);
      if (!before) return false;
      await link.execute('UPDATE deadline_rules SET offset_days = ?, warn_days = ?, active = ? WHERE code = ?', [offset, warn, active ? 1 : 0, req.params.code]);
      if (req.params.code === 'EVALUATION') {
        await link.execute('UPDATE deadline_rules SET note_reference = ?, note_date = ? WHERE code = ?', [noteReference || null, realDate(noteDate) ? noteDate : null, req.params.code]);
      }
      await link.execute('INSERT INTO audit_log (user_id, action, entity, details) VALUES (?, ?, ?, ?)',
        [req.user.id, 'update', 'rule', JSON.stringify({ code: req.params.code, before, after: { offset_days: offset, warn_days: warn, active } })]);
      return true;
    });
    if (found) await engine.recalculate(db);
    res.status(found ? 200 : 404).json(found ? { ok: true } : { error: 'Not found' });
  }));

  // alerts are also recalculated without anyone opening the page: at start, then every hour
  const daily = () => engine.recalculate(db).catch(err => console.error('Alerts:', err.message));
  daily();
  setInterval(daily, 3600000).unref();

  app.get('/api/consultations', agent, safe(async (req, res) => {
    const [rows] = await db.query(SELECT + ' ORDER BY COALESCE(opening_date, planned_date) DESC, id DESC');
    res.json(rows);
  }));

  app.post('/api/consultations', editor, safe(async (req, res) => {
    const { values, errors } = check(req.body || {});
    if (errors) return res.status(400).json({ errors });
    const id = await transaction(async link => {
      const [result] = await link.execute(`INSERT INTO consultations (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`, COLUMNS.map(c => values[c]));
      await record(link, req.user.id, 'create', result.insertId, values);
      return result.insertId;
    });
    res.status(201).json({ id });
  }));

  app.put('/api/consultations/:id', editor, safe(async (req, res) => {
    const { values, errors } = check(req.body || {});
    if (errors) return res.status(400).json({ errors });
    const id = Number(req.params.id) || 0;
    const found = await transaction(async link => {
      const [[before]] = await link.query(SELECT + ' WHERE id = ? FOR UPDATE', [id]);
      if (!before) return false;
      await link.execute(`UPDATE consultations SET ${COLUMNS.map(c => c + ' = ?').join(', ')} WHERE id = ?`, [...COLUMNS.map(c => values[c]), id]);
      // only the fields that changed, with the old and new value
      const same = (a, b) => (a === null || b === null) ? a === b : String(a) === String(b) || Number(a) === Number(b);
      const changes = Object.fromEntries(COLUMNS.filter(c => !same(before[c], values[c])).map(c => [c, [before[c], values[c]]]));
      if (Object.keys(changes).length) await record(link, req.user.id, 'update', id, changes);
      return true;
    });
    res.status(found ? 200 : 404).json(found ? { ok: true } : { error: 'Not found' });
  }));
};
