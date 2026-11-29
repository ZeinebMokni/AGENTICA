// db-client.js — how the pages talk to server.js. If the server is off, the pages keep working in the browser.
const DB_API = 'http://localhost:3000/api';
let DB_TOKEN = '';                       // read once, so another log-in in another tab cannot change whose data is saved
try { DB_TOKEN = localStorage.getItem('afi-token') || ''; } catch (e) {}

async function dbCall(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  if (DB_TOKEN) headers.Authorization = 'Bearer ' + DB_TOKEN;
  const reply = await fetch(DB_API + path, { method, headers, body: body && JSON.stringify(body), keepalive: method !== 'GET' && JSON.stringify(body || '').length < 60000 });
  if (!reply.ok) throw new Error('HTTP ' + reply.status);
  return reply.json();
}

let DB_SESSION = '';
try {
  DB_SESSION = sessionStorage.getItem('dalila-session') || Math.random().toString(36).slice(2) + Date.now().toString(36);
  sessionStorage.setItem('dalila-session', DB_SESSION);
} catch (e) { DB_SESSION = 'no-storage-' + Date.now(); }

let dbQueue = Promise.resolve();         // keeps the question saved before its opinion
const dbSend = (path, body) => dbQueue = dbQueue.then(() => dbCall(path, 'POST', body)).catch(() => {});
const dbLog = (question, answer, lang, understood) => dbSend('/chat/log', { session_id: DB_SESSION, question, answer, lang, understood });
const dbOpinion = (question, useful, comment, lang) => dbSend('/chat/opinion', { session_id: DB_SESSION, question, useful, comment, lang });
