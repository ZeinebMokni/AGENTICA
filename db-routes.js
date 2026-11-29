// db-routes.js — saves what the investor page, the chat and the administrator page do.
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const cut = (value, size) => String(value ?? '').slice(0, size);
// no e-mail address or phone number is kept in the logs
const scrub = text => cut(text, 2000).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\+?\d[\d\s.-]{6,}\d/g, '[number]');
const ROLE_NAMES = ['visitor', 'promoter', 'agent', 'admin'];

module.exports = (app, db, auth) => {
  const only = role => [auth, (req, res, next) => req.user.role === role ? next() : res.status(403).json({ error: 'Not allowed' })];
  const safe = run => async (req, res) => {
    try { await run(req, res); } catch (err) { console.error(err.message); res.status(500).json({ error: 'Server error' }); }
  };
  async function transaction(work) {
    const link = await db.getConnection();
    try {
      await link.beginTransaction();
      await work(link);
      await link.commit();
    } catch (err) {
      await link.rollback();
      throw err;
    } finally {
      link.release();
    }
  }

  // ---------- chat: questions and opinions (visitors have no account) ----------
  function userId(req) {
    try { return jwt.verify(req.headers.authorization.split(' ')[1], process.env.JWT_SECRET || 'afi_secret').id; } catch { return null; }
  }
  app.post('/api/chat/log', safe(async (req, res) => {
    const { session_id, question, answer, lang, understood } = req.body;
    if (!question) return res.status(400).json({ error: 'Question required' });
    await db.execute('INSERT INTO dalila_logs (session_id, user_id, question, answer, lang, understood) VALUES (?, ?, ?, ?, ?, ?)',
      [cut(session_id, 100), userId(req), scrub(cut(question, 500)), scrub(answer), cut(lang, 10), understood ? 1 : 0]);
    res.json({ ok: true });
  }));
  app.post('/api/chat/opinion', safe(async (req, res) => {
    const { session_id, question, useful, comment, lang } = req.body;
    if (!session_id || !question) return res.status(400).json({ error: 'Missing' });
    const text = scrub(cut(question, 500)), note = scrub(cut(comment, 300));
    const [[row]] = await db.query('SELECT id FROM dalila_logs WHERE session_id = ? AND question = ? ORDER BY id DESC LIMIT 1', [cut(session_id, 100), text]);
    if (row) await db.execute('UPDATE dalila_logs SET useful = ?, comment = ? WHERE id = ?', [useful ? 1 : 0, note, row.id]);
    else await db.execute('INSERT INTO dalila_logs (session_id, user_id, question, lang, useful, comment) VALUES (?, ?, ?, ?, ?, ?)',
      [cut(session_id, 100), userId(req), text, cut(lang, 10), useful ? 1 : 0, note]);
    res.json({ ok: true });
  }));

  // ---------- investor: projects, documents, favourites, conversations, requests ----------
  app.get('/api/investor/state', only('promoter'), safe(async (req, res) => {
    const [rows] = await db.query('SELECT * FROM projects WHERE user_id = ? ORDER BY client_id', [req.user.id]);
    const projects = [];
    for (const p of rows) {
      const [docs] = await db.query('SELECT doc_index FROM project_documents WHERE project_id = ?', [p.id]);
      const [favs] = await db.query('SELECT lot_key, reason FROM favourites WHERE project_id = ?', [p.id]);
      const [talks] = await db.query('SELECT * FROM conversations WHERE project_id = ? ORDER BY client_id DESC', [p.id]);
      const [asked] = await db.query('SELECT reference, lot_label, created_at FROM requests WHERE project_id = ? AND user_id = ? ORDER BY id DESC', [p.id, req.user.id]);
      let chat = [];
      try { chat = JSON.parse(p.chat) || []; } catch {}
      projects.push({ id: p.client_id, name: p.name, activity: p.activity, area: p.area, region: p.region, budget: p.budget, jobs: p.jobs,
        investment: p.investment, stage: p.stage, lot: p.lot_key || '', compare: p.compare_keys ? p.compare_keys.split(',') : [], chat,
        docs: docs.map(d => d.doc_index), favourites: favs.map(f => [f.lot_key, f.reason || '']),
        conversations: talks.map(c => ({ id: Number(c.client_id), date: c.date_label, title: c.title, seen: c.seen, open: c.open_question })),
        requests: asked.map(r => ({ ref: r.reference, date: new Date(r.created_at).toLocaleDateString('en-GB'), lot: r.lot_label })) });
    }
    res.json({ projects });
  }));
  app.put('/api/investor/state', only('promoter'), safe(async (req, res) => {
    const list = req.body.projects;
    if (!Array.isArray(list) || list.length > 50) return res.status(400).json({ error: 'Invalid' });
    const items = value => Array.isArray(value) ? value.slice(0, 60) : [];
    await transaction(async link => {
      const kept = [];
      for (const p of list) {
        const clientId = parseInt(p.id, 10);
        if (!clientId) continue;
        kept.push(clientId);
        const values = [cut(p.name, 100), cut(p.activity, 100), cut(p.area, 20), cut(p.region, 60), cut(p.budget, 20), cut(p.jobs, 20),
          cut(p.investment, 20), Math.min(4, Math.max(0, parseInt(p.stage, 10) || 0)), cut(p.lot, 50), cut(items(p.compare).join(','), 120),
          JSON.stringify(items(p.chat).slice(-40))];
        await link.execute(`INSERT INTO projects (user_id, client_id, name, activity, area, region, budget, jobs, investment, stage, lot_key, compare_keys, chat)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), activity=VALUES(activity), area=VALUES(area),
          region=VALUES(region), budget=VALUES(budget), jobs=VALUES(jobs), investment=VALUES(investment), stage=VALUES(stage), lot_key=VALUES(lot_key),
          compare_keys=VALUES(compare_keys), chat=VALUES(chat)`, [req.user.id, clientId, ...values]);
        const [[{ id }]] = await link.query('SELECT id FROM projects WHERE user_id = ? AND client_id = ?', [req.user.id, clientId]);
        for (const table of ['project_documents', 'favourites', 'conversations']) await link.query(`DELETE FROM ${table} WHERE project_id = ?`, [id]);
        for (const doc of new Set(items(p.docs).map(Number))) await link.execute('INSERT INTO project_documents VALUES (?, ?)', [id, doc]);
        for (const [lot, reason] of new Map(items(p.favourites).map(f => [cut(f[0], 50), f[1]]))) await link.execute('INSERT INTO favourites VALUES (?, ?, ?)', [id, lot, cut(reason, 100)]);
        for (const c of items(p.conversations)) await link.execute('INSERT INTO conversations (project_id, client_id, date_label, title, seen, open_question) VALUES (?, ?, ?, ?, ?, ?)',
          [id, Number(c.id) || 0, cut(c.date, 30), cut(c.title, 120), cut(c.seen, 500), cut(c.open, 300)]);
        // a confirmed request is added once and never removed by a later save
        for (const r of items(p.requests)) {
          const [[found]] = await link.query('SELECT id FROM requests WHERE user_id = ? AND reference = ?', [req.user.id, cut(r.ref, 30)]);
          if (!found) await link.execute("INSERT INTO requests (user_id, project_id, reference, lot_label, status) VALUES (?, ?, ?, ?, 'submitted')",
            [req.user.id, id, cut(r.ref, 30), cut(r.lot, 100)]);
        }
      }
      await link.query(`DELETE FROM projects WHERE user_id = ?${kept.length ? ' AND client_id NOT IN (?)' : ''}`, kept.length ? [req.user.id, kept] : [req.user.id]);
    });
    res.json({ ok: true });
  }));

  // ---------- administrator: engines, languages, users and rights ----------
  app.get('/api/admin/config', only('admin'), safe(async (req, res) => {
    const [[row]] = await db.query('SELECT data FROM settings WHERE id = 1');
    const [rights] = await db.query('SELECT role, right_key FROM role_rights');
    const [users] = await db.query("SELECT name, email, role, active FROM users WHERE role <> 'visitor' ORDER BY id");
    res.json({ settings: row ? JSON.parse(row.data) : null, rights, users });
  }));
  app.put('/api/admin/config', only('admin'), safe(async (req, res) => {
    const { settings, rights, users, removed } = req.body;
    if (!settings || !Array.isArray(rights) || !Array.isArray(users) || !Array.isArray(removed)) return res.status(400).json({ error: 'Invalid' });
    const me = req.user.id;
    await transaction(async link => {
      await link.execute('INSERT INTO settings (id, data, updated_by) VALUES (1, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_by = VALUES(updated_by)',
        [JSON.stringify(settings), me]);
      await link.query('DELETE FROM role_rights');
      for (const [role, key] of rights) if (ROLE_NAMES.includes(role)) await link.execute('INSERT IGNORE INTO role_rights VALUES (?, ?)', [role, cut(key, 30)]);
      for (const user of users.slice(0, 500)) {
        const email = cut(user.email, 255).trim().toLowerCase();
        if (!email || !ROLE_NAMES.includes(user.role)) continue;
        const [[found]] = await link.query('SELECT id FROM users WHERE email = ?', [email]);
        if (!found) {                        // no usable password: the account cannot log in until one is set
          await link.execute('INSERT INTO users (email, password, name, role, active) VALUES (?, ?, ?, ?, ?)',
            [email, await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10), cut(user.name, 100), user.role, user.active ? 1 : 0]);
        } else if (found.id !== me) {        // administrators cannot lock themselves out
          await link.execute('UPDATE users SET role = ?, active = ? WHERE id = ?', [user.role, user.active ? 1 : 0, found.id]);
        }
      }
      // "Remove" disables the account: its projects and requests are kept
      for (const email of removed) await link.execute('UPDATE users SET active = 0 WHERE email = ? AND id <> ?', [cut(email, 255), me]);
    });
    res.json({ ok: true });
  }));
};
