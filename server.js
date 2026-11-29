// server.js — AFI Dashboard API
// Start with: node server.js
require('dotenv').config();
const express = require('express');
const mysql   = require('mysql2/promise');
const cors    = require('cors');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const path    = require('path');

const app = express();
app.use(cors());
app.use(express.json());
// Only the web pages and their files can be downloaded: never the server scripts, settings or account files.
const SERVER_ONLY = ['server.js', 'create-admin.js', 'create-demo-accounts.js', 'import-data.js', 'db-upgrade.js', 'db-routes.js', 'db-marches.js', 'marches-routes.js', 'marches-engine.js', 'db-marches3.js', 'db-marches5.js', 'db-marches6.js'];
const PUBLIC_FILES = new Set(require('fs').readdirSync(__dirname)
  .filter(f => /\.(html|css|js|png|jpe?g|svg|ico)$/i.test(f) && !SERVER_ONLY.includes(f.toLowerCase()))
  .map(f => '/' + f.toLowerCase()));
app.get('/', (req, res) => res.redirect('/accueil.html'));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || PUBLIC_FILES.has(req.path.toLowerCase())) return next();
  res.status(404).send('Not found');
});
app.use(express.static(path.join(__dirname)));  // serve HTML files

// ════════════════════════════════
//  DATABASE POOL
// ════════════════════════════════
const db = mysql.createPool({
  host           : process.env.DB_HOST || 'localhost',
  user           : process.env.DB_USER || 'root',
  password       : process.env.DB_PASS || '',
  database       : process.env.DB_NAME || 'afi_dashboard',
  waitForConnections: true,
  connectionLimit: 10,
});

// ════════════════════════════════
//  AUTH MIDDLEWARE
// ════════════════════════════════
async function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });
  try {
    const claim = jwt.verify(token, process.env.JWT_SECRET || 'afi_secret');
    // role and "active" are read again, so a change by the administrator applies at once
    const [[user]] = await db.query('SELECT id, role, name, active FROM users WHERE id = ?', [claim.id]);
    if (!user || !user.active) return res.status(401).json({ error: 'Account disabled' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
  next();
}

// ════════════════════════════════
//  ZONES
// ════════════════════════════════

// GET /api/zones — all zones with free lot count
app.get('/api/zones', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT z.*, COUNT(l.id) AS free_lots
      FROM zones z
      LEFT JOIN lots l ON l.zone_id = z.id AND l.status = 'free'
      GROUP BY z.id
      ORDER BY z.region, z.name
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/zones/:id — single zone
app.get('/api/zones/:id', async (req, res) => {
  try {
    const [[zone]] = await db.query('SELECT * FROM zones WHERE id = ?', [req.params.id]);
    if (!zone) return res.status(404).json({ error: 'Zone not found' });
    const [lots] = await db.query(
      'SELECT * FROM lots WHERE zone_id = ? AND status = "free" ORDER BY surface_m2',
      [req.params.id]
    );
    res.json({ ...zone, lots });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/zones/search?region=Sfax&maxPrice=50&maxPortKm=100
app.get('/api/zones/filter/search', async (req, res) => {
  try {
    const { region, maxPrice, maxPortKm, available } = req.query;
    let sql = `
      SELECT z.*, COUNT(l.id) AS free_lots
      FROM zones z
      LEFT JOIN lots l ON l.zone_id = z.id AND l.status = 'free'
      WHERE 1=1
    `;
    const params = [];
    if (region)     { sql += ' AND z.region = ?';        params.push(region); }
    if (maxPrice)   { sql += ' AND z.price <= ?';         params.push(maxPrice); }
    if (maxPortKm)  { sql += ' AND z.port_km <= ?';       params.push(maxPortKm); }
    sql += ' GROUP BY z.id';
    if (available === '1') sql += ' HAVING free_lots > 0';
    sql += ' ORDER BY z.price ASC';

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════
//  LOTS
// ════════════════════════════════

// GET /api/lots?zone_id=5&minSurface=1000&maxSurface=5000
app.get('/api/lots', async (req, res) => {
  try {
    const { zone_id, minSurface, maxSurface } = req.query;
    let sql = 'SELECT l.*, z.name AS zone_name, z.region FROM lots l JOIN zones z ON z.id = l.zone_id WHERE l.status = "free"';
    const params = [];
    if (zone_id)    { sql += ' AND l.zone_id = ?';        params.push(zone_id); }
    if (minSurface) { sql += ' AND l.surface_m2 >= ?';    params.push(minSurface); }
    if (maxSurface) { sql += ' AND l.surface_m2 <= ?';    params.push(maxSurface); }
    sql += ' ORDER BY l.surface_m2';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════
//  AUTH
// ════════════════════════════════

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    if (password.length < 8) return res.status(400).json({ error: 'Password: at least 8 characters' });
    if (/@afi(\.nat)?\.tn$/i.test(email.trim())) return res.status(400).json({ error: 'AFI accounts already exist' });
    const hash = await bcrypt.hash(password, 10);
    const [r] = await db.execute(
      "INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, 'promoter')",
      [email.toLowerCase().trim(), hash, name || '']
    );
    res.json({ id: r.insertId, message: 'Account created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Email already used' });
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [[user]] = await db.query('SELECT * FROM users WHERE email = ?', [email?.toLowerCase().trim()]);
    if (!user || !user.active || !(await bcrypt.compare(password || '', user.password)))
      return res.status(401).json({ error: 'Invalid email or password' });
    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'afi_secret',
      { expiresIn: '7d' }
    );
    res.json({ token, role: user.role, name: user.name, id: user.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me (check token)
app.get('/api/auth/me', auth, (req, res) => res.json(req.user));

// ════════════════════════════════
//  REQUESTS (demandes d'acquisition)
// ════════════════════════════════

// POST /api/requests
app.post('/api/requests', auth, async (req, res) => {
  try {
    const { lot_id, note } = req.body;
    const [r] = await db.execute(
      'INSERT INTO requests (user_id, lot_id, note) VALUES (?, ?, ?)',
      [req.user.id, lot_id, note || '']
    );
    res.json({ id: r.insertId, message: 'Request submitted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/requests/mine — user's own requests
app.get('/api/requests/mine', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, l.lot_ref, l.surface_m2, z.name AS zone_name, z.region
      FROM requests r
      JOIN lots l  ON l.id = r.lot_id
      JOIN zones z ON z.id = l.zone_id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `, [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/requests — admin: all requests
app.get('/api/requests', auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, u.email, u.name AS user_name,
             l.lot_ref, l.surface_m2, z.name AS zone_name, z.region
      FROM requests r
      JOIN users u ON u.id = r.user_id
      JOIN lots l  ON l.id = r.lot_id
      JOIN zones z ON z.id = l.zone_id
      ORDER BY r.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/requests/:id — admin: update status
app.patch('/api/requests/:id', auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    await db.execute('UPDATE requests SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════
//  DALILA LOGS
// ════════════════════════════════

// POST /api/dalila/log
app.post('/api/dalila/log', async (req, res) => {
  try {
    const { session_id, question, answer, lang, useful } = req.body;
    await db.execute(
      'INSERT INTO dalila_logs (session_id, question, answer, lang, useful) VALUES (?, ?, ?, ?, ?)',
      [session_id || null, question || '', answer || '', lang || 'fr', useful ?? null]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dalila/logs — admin
app.get('/api/dalila/logs', auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM dalila_logs ORDER BY created_at DESC LIMIT 200'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════
//  STATS  (admin dashboard)
// ════════════════════════════════
app.get('/api/stats', auth, adminOnly, async (req, res) => {
  try {
    const [[{ total_zones }]]    = await db.query('SELECT COUNT(*) AS total_zones FROM zones');
    const [[{ total_lots }]]     = await db.query('SELECT COUNT(*) AS total_lots FROM lots WHERE status="free"');
    const [[{ total_users }]]    = await db.query('SELECT COUNT(*) AS total_users FROM users');
    const [[{ total_requests }]] = await db.query('SELECT COUNT(*) AS total_requests FROM requests');
    const [by_region]            = await db.query(
      'SELECT region, COUNT(*) AS count FROM zones GROUP BY region ORDER BY count DESC'
    );
    res.json({ total_zones, total_lots, total_users, total_requests, by_region });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

require('./db-routes')(app, db, auth);
require('./marches-routes')(app, db, auth);

// ════════════════════════════════
//  START SERVER
// ════════════════════════════════
const PORT = process.env.PORT || 3000;
app.listen(PORT, '127.0.0.1', () => {      // this computer only
  console.log('');
  console.log('  ✅  AFI API Server running');
  console.log(`  🌍  http://localhost:${PORT}`);
  console.log(`  🗺️   http://localhost:${PORT}/carte.html`);
  console.log(`  🔑  http://localhost:${PORT}/api/zones`);
  console.log('');
});
