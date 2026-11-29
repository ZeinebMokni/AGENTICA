// System administrator: LLM engines, speech engines, languages, users and rights.
// FRONT END ONLY. Settings are saved in this browser. No API key is ever asked for or stored here.

function h(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child !== null && child !== '' && child !== false));
  return node;
}
const $ = id => document.getElementById(id);
const copy = value => JSON.parse(JSON.stringify(value));

// voice codes and voices as listed in the specification; to be checked with the providers
const LANGUAGES = [
  { code: 'tn', name: 'Tunisian', sample: 'عسلامة، كيفاش نعاونك؟', voice: 'ar-TN', rtl: true, azure: 'ar-TN-ReemNeural', note: 'Priority language' },
  { code: 'fr', name: 'French', sample: 'Bonjour, comment puis-je vous aider ?', voice: 'fr-FR', azure: 'French voice', note: '' },
  { code: 'en', name: 'English', sample: 'Hello, how can I help you?', voice: 'en-US', azure: 'English voice', note: '' },
  { code: 'ar', name: 'Standard Arabic', sample: 'مرحبا، كيف يمكنني مساعدتك؟', voice: 'ar-SA', rtl: true, azure: 'Arabic voice', note: '' },
  { code: 'dz', name: 'Algerian', sample: 'واش راك، كيفاه نعاونك؟', voice: 'ar-DZ', rtl: true, azure: 'ar-DZ-AminaNeural', note: 'Do not confuse with Tunisian' },
  { code: 'ly', name: 'Libyan', sample: 'شن حالك، كيف نقدر نساعدك؟', voice: 'ar-LY', rtl: true, azure: 'ar-LY-ImanNeural', note: 'Google speech-to-text not listed' },
  { code: 'de', name: 'German', sample: 'Hallo, wie kann ich Ihnen helfen?', voice: 'de-DE', azure: 'de-DE-KatjaNeural', note: '' },
  { code: 'tr', name: 'Turkish', sample: 'Merhaba, nasıl yardımcı olabilirim?', voice: 'tr-TR', azure: 'Voice to be verified', note: 'Check the Azure voice list' },
];
const STT = ['Browser (Web Speech)', 'Azure Speech', 'Google Speech-to-Text', 'whisper-tn-ct2 (local, Tunisian)'];
const TTS = ['Browser (Web Speech)', 'Azure Speech', 'silma-tts-derja (local, Tunisian)', 'tunisian-xtts-v1 (local, Tunisian)'];
const ROLES = ['Visitor', 'Promoter', 'AFI agent', 'Administrator'];
const ACCOUNT_ROLES = ROLES.slice(1);                     // a visitor has no account
const RIGHTS = [['chat', 'Talk to Dalila'], ['request', 'Prepare an acquisition request'], ['clients', 'See clients and their files'],
  ['knowledge', 'Edit knowledge and sources'], ['learning', 'Cancel what Dalila learned'], ['settings', 'Configure engines and languages'], ['users', 'Manage users and rights']];
const LOCKED = ['Administrator:settings', 'Administrator:users'];      // the administrator can never lock themselves out
const FORBIDDEN = ['Visitor:request', ...['Visitor', 'Promoter'].flatMap(r => ['clients', 'knowledge', 'learning', 'settings', 'users'].map(k => `${r}:${k}`))];

const DEFAULTS = {
  llm: [{ id: 'gemini', name: 'Gemini', where: 'Cloud service', model: 'model name to set', on: true, timeout: 25 },
    { id: 'ollama', name: 'Ollama', where: 'Local model', model: 'model name to set', on: true, timeout: 30 }],
  speech: { stt: { tn: STT[1], fr: STT[0], en: STT[0], ar: STT[0], dz: STT[1], ly: STT[1], de: STT[0], tr: STT[0] },
    tts: { tn: TTS[1], fr: TTS[0], en: TTS[0], ar: TTS[0], dz: TTS[1], ly: TTS[1], de: TTS[0], tr: TTS[0] }, consent: true },
  languages: { tn: true, fr: true, en: true, ar: true, dz: true, ly: true, de: true, tr: true }, fallbackLanguage: 'ar',
  users: [{ name: 'Example Administrator', email: 'admin@afi.nat.tn', role: 'Administrator', active: true },
    { name: 'Example Agent', email: 'agent@afi.nat.tn', role: 'AFI agent', active: true },
    { name: 'Example Investor', email: 'investor@example.test', role: 'Promoter', active: true }],
  rights: { Visitor: ['chat'], Promoter: ['chat', 'request'], 'AFI agent': ['chat', 'clients', 'knowledge', 'learning'], Administrator: RIGHTS.map(r => r[0]) },
};

const store = versioned('dalila-system-v2');
let remote = null;                       // the configuration read from the database
const saved = () => copy(remote || (store.number && store.data.llm ? store.data : DEFAULTS));
let draft = saved();
let page = 'overview';

const dirty = () => JSON.stringify(draft) !== JSON.stringify(saved());
const change = () => { $('savebar').hidden = !dirty(); };
const redraw = () => { draw(); change(); };

const card = (title, ...content) => h('section', { className: 'card' }, h('h2', { textContent: title }), ...content);
const note = textContent => h('p', { className: 'sub', textContent });
const button = (textContent, onclick, className = 'ghost small') => h('button', { type: 'button', textContent, onclick, className });
function toggle(on, onchange, label, disabled = false) {
  const box = h('input', { type: 'checkbox', checked: on, disabled, role: 'switch' });
  box.setAttribute('aria-label', label);
  box.onchange = () => { onchange(box.checked); change(); };
  return h('label', { className: 'switch' }, box, h('i'));
}
function select(options, value, onchange, label) {
  const node = h('select', {}, ...options.map(o => h('option', { value: o, textContent: o })));
  node.value = value;
  node.setAttribute('aria-label', label);
  node.onchange = () => { onchange(node.value); change(); };
  return node;
}
const table = (head, rows) => h('table', {}, h('thead', {}, h('tr', {}, ...head.map(textContent => h('th', { textContent })))),
  h('tbody', {}, ...rows.map(cells => h('tr', {}, ...cells.map(cell => h('td', {}, cell))))));
function message(title, ...content) {
  const box = h('dialog');
  box.append(h('h2', { textContent: title }), ...content, button('Close', () => box.close(), 'solid'));
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
  return box;
}

const ICONS = {
  overview: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', llm: 'M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M6 6h12v12H6zM10 10h4v4h-4z',
  speech: 'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4M9 21h6', languages: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 7M18 15c3 0 4 3 4 6' };
function icon(key) {
  const wrap = h('i');
  wrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[key]}"/></svg>`;
  return wrap;
}

// ---------- overview ----------
function overview() {
  const languages = LANGUAGES.filter(l => draft.languages[l.code]);
  const engines = draft.llm.filter(e => e.on);
  const stats = [['llm', engines.length ? engines[0].name : 'None', 'Main LLM engine'], ['speech', draft.speech.tts.tn.replace(/ \(.*\)/, ''), 'Tunisian voice'],
    ['languages', `${languages.length} / 8`, 'Languages enabled'], ['users', `${draft.users.filter(u => u.active).length}`, 'Active users']];
  return [h('div', { className: 'stats' }, ...stats.map(([target, value, label]) => h('button', { type: 'button', className: 'stat', onclick: () => go(target) },
    icon(target), h('b', { textContent: value }), h('span', { textContent: label }))))];
}

// ---------- 1. LLM engines ----------
function llm() {
  const engines = draft.llm.map((engine, index) => {
    const model = h('input', { value: engine.model, maxLength: 60 });
    model.oninput = () => { engine.model = model.value; change(); };
    const slider = (key, min, max, step, unit) => {      // time limit
      const out = h('output', { textContent: engine[key] + unit });
      const range = h('input', { type: 'range', min, max, step, value: engine[key] });
      range.oninput = () => { engine[key] = Number(range.value); out.textContent = engine[key] + unit; change(); };
      return h('label', {}, h('span', {}, 'Time limit ', out), range);
    };
    return h('div', { className: 'engine' + (engine.on ? '' : ' off') },
      h('div', { className: 'row' }, h('span', { className: 'chip', textContent: index === 0 ? 'Main' : 'Backup' }), h('b', { textContent: engine.name }), h('small', { textContent: engine.where }),
        toggle(engine.on, on => { engine.on = on; redraw(); }, `Enable ${engine.name}`)),
      h('div', { className: 'grid' }, h('label', {}, 'Model', model), slider('timeout', 5, 35, 1, ' s')),
      index > 0 ? button('↑ Make main', () => { draft.llm.splice(index, 1); draft.llm.unshift(engine); redraw(); }) : null);
  });
  const chain = [...draft.llm.filter(e => e.on).map(e => e.name), 'Guided answers without AI'];
  return [card('Engines, in order of use', ...engines),
    card('If an engine fails', h('div', { className: 'chain' }, ...chain.flatMap((name, i) => [i ? h('em', { textContent: '→' }) : null, h('span', { textContent: name })])),
      note('The specification asks for a text answer even when an API fails, within 35 seconds.')),
    card('API keys', note('Keys are set on the server in environment variables. This page never asks for them and never stores them.'))];
}

// ---------- 2. speech to text and text to speech ----------
function speak(language) {
  if (!window.speechSynthesis) return message('Voice', note('This browser cannot read text aloud.'));
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(language.sample);
  speech.lang = language.voice;
  speechSynthesis.speak(speech);
}
function speech() {
  const rows = LANGUAGES.map(l => [h('b', { textContent: l.name }), l.voice,
    select(STT, draft.speech.stt[l.code], v => draft.speech.stt[l.code] = v, `Speech to text for ${l.name}`),
    select(TTS, draft.speech.tts[l.code], v => draft.speech.tts[l.code] = v, `Text to speech for ${l.name}`),
    button('🔊 Browser voice', () => speak(l))]);
  const privacy = (key, text) => h('div', { className: 'row' }, toggle(draft.speech[key], v => draft.speech[key] = v, text), h('span', { textContent: text }));
  return [card('Engine per language', table(['Language', 'Code', 'Speech to text (STT)', 'Text to speech (TTS)', 'Test'], rows),
    note('Test plays the browser’s own voice, if it has one for that language. It does not test Azure or the local models.')),
    card('Privacy', privacy('consent', 'Ask for consent before using the microphone'),
      note('Audio recordings are not kept. Target: speech recognised in 4 seconds at most.'))];
}

// ---------- 3. languages ----------
function languages() {
  const active = () => LANGUAGES.filter(l => draft.languages[l.code]);
  const tiles = LANGUAGES.map(l => {
    const on = draft.languages[l.code];
    return h('div', { className: 'language' + (on ? '' : ' off') },
      h('div', { className: 'row' }, h('b', { textContent: l.name }), h('span', { className: 'chip', textContent: l.code }),
        toggle(on, value => { draft.languages[l.code] = value || active().length === 1; redraw(); }, `Enable ${l.name}`, on && active().length === 1)),
      h('p', { className: 'sample', textContent: l.sample, dir: l.rtl ? 'rtl' : 'ltr' }),
      h('small', { textContent: `Voice ${l.voice} · ${l.azure}${l.rtl ? ' · right to left' : ''}` }),
      l.note ? h('small', { className: 'tip', textContent: l.note }) : null);
  });
  return [card('Languages of Dalila', h('div', { className: 'languages' }, ...tiles)),
    card('When a dialect has no suitable voice', h('p', { textContent: 'The answer is read in Arabic.' }), note('The visitor is told, and the text answer stays in their language.'))];
}

// ---------- 4. users and rights ----------
const activeAdmins = () => draft.users.filter(u => u.role === 'Administrator' && u.active).length;
function users() {
  const rows = draft.users.map((user, index) => {
    const last = user.role === 'Administrator' && user.active && activeAdmins() === 1;
    const role = select(ACCOUNT_ROLES, user.role, v => { user.role = v; redraw(); }, `Role of ${user.name}`);
    role.disabled = last;
    return [h('div', {}, h('b', { textContent: user.name }), h('small', { textContent: user.email })), role,
      toggle(user.active, v => { user.active = v; redraw(); }, `Account of ${user.name} active`, last),
      last ? h('small', { textContent: 'Last administrator' }) : button('Remove', () => { draft.users.splice(index, 1); redraw(); }, 'ghost small danger')];
  });
  const name = h('input', { placeholder: 'Full name', required: true, maxLength: 80 });
  const email = h('input', { type: 'email', placeholder: 'Email address', required: true, maxLength: 120 });
  const role = h('select', {}, ...ACCOUNT_ROLES.map(r => h('option', { value: r, textContent: r })));
  const error = h('p', { className: 'check warn' });
  const form = h('form', { className: 'add' }, name, email, role, h('button', { className: 'solid', textContent: '+ Add user' }));
  form.onsubmit = event => {
    event.preventDefault();
    const address = email.value.trim().toLowerCase();
    if (!name.value.trim()) return;
    if (draft.users.some(u => u.email === address)) return error.textContent = 'This email address already has an account.';
    if (role.value !== 'Promoter' && !address.endsWith('@afi.nat.tn')) return error.textContent = 'Agent and administrator accounts need an @afi.nat.tn address.';
    draft.users.push({ name: name.value.trim(), email: address, role: role.value, active: true });
    redraw();
  };
  const matrix = RIGHTS.map(([key, label]) => [label, ...ROLES.map(r => {
    const id = `${r}:${key}`, locked = LOCKED.includes(id) || FORBIDDEN.includes(id);
    return toggle(draft.rights[r].includes(key), v => { draft.rights[r] = v ? [...draft.rights[r], key] : draft.rights[r].filter(x => x !== key); }, `${r}: ${label}`, locked);
  })]);
  return [card('Accounts', table(['User', 'Role', 'Active', ''], rows), form, error, note('A new account has no password yet, so it cannot log in. “Remove” disables the account.')),
    card('Rights by role', table(['Permission', ...ROLES], matrix), note('Greyed switches are fixed: visitors and promoters never see other clients, and administrators keep control of settings and users.'))];
}

// ---------- navigation, saving and history ----------
const PAGES = {
  overview: ['🏠', 'Overview', '', overview],
  llm: ['🧠', 'LLM engines', 'Choose the engines that understand and write', llm],
  speech: ['🎙️', 'Speech (STT / TTS)', 'Engines that listen and speak', speech],
  languages: ['🌍', 'Languages', 'Languages Dalila understands and answers in', languages],
  users: ['👥', 'Users and rights', 'Who can do what', users],
};
function go(next) { page = next; redraw(); scrollTo({ top: 0 }); }
function draw() {
  const [, title, subtitle, view] = PAGES[page];
  $('heading').textContent = title;
  $('subheading').textContent = subtitle;
  $('subheading').hidden = !subtitle;
  $('history').hidden = page === 'overview';          // nothing to restore on the overview
  $('menu').replaceChildren(...Object.entries(PAGES).map(([key, [, label]]) => {
    const entry = h('button', { type: 'button', onclick: () => go(key) }, icon(key), label);
    if (key === page) entry.setAttribute('aria-current', 'page');
    return entry;
  }));
  $('view').replaceChildren(...view());
}

$('save').onclick = () => {
  const before = saved();
  const parts = [['llm', 'LLM engines'], ['speech', 'speech'], ['languages', 'languages'], ['users', 'users'], ['rights', 'rights']]
    .filter(([key]) => JSON.stringify(before[key]) !== JSON.stringify(draft[key])).map(([, label]) => label);
  const summary = 'Changed: ' + parts.join(', ');
  if (!remote) {
    store.commit(summary, draft);
    change();
    return message(store.saved ? '✓ Saved in this browser only' : 'Not saved', note('The database is not connected: log in again with the server running.'));
  }
  const next = copy(draft);
  dbCall('/admin/config', 'PUT', {
    settings: { llm: next.llm, speech: next.speech, languages: next.languages },
    rights: ROLES.flatMap(role => next.rights[role].map(key => [DB_ROLE[role], key])),
    users: next.users.map(u => ({ ...u, role: DB_ROLE[u.role] })),
    removed: before.users.filter(u => !next.users.some(n => n.email === u.email)).map(u => u.email),
  }).then(async () => {
    store.commit(summary, next);
    await loadConfig();
    message('✓ Saved in the database', note('The demonstration agent does not use these settings yet.'));
  }).catch(() => message('Not saved', note('The database refused or the server is off. Your changes are still on this page.')));
};

// ---------- database ----------
const DB_ROLE = { Visitor: 'visitor', Promoter: 'promoter', 'AFI agent': 'agent', Administrator: 'admin' };
const UI_ROLE = Object.fromEntries(Object.entries(DB_ROLE).map(([ui, role]) => [role, ui]));
async function loadConfig() {
  if (!DB_TOKEN) return;
  let data;
  try { data = await dbCall('/admin/config'); } catch (e) { return; }
  const base = copy(DEFAULTS);
  Object.assign(base, data.settings || {});
  base.users = data.users.map(u => ({ name: u.name || u.email, email: u.email, role: UI_ROLE[u.role], active: Boolean(u.active) }));
  if (data.rights.length) {
    base.rights = Object.fromEntries(ROLES.map(role => [role, data.rights.filter(r => r.role === DB_ROLE[role]).map(r => r.right_key)]));
  }
  remote = base;
  draft = saved();
  document.querySelector('.demo').textContent = 'Saved in the database · the agent is a demonstration';
  redraw();
}
loadConfig();
$('discard').onclick = () => { draft = saved(); redraw(); };
$('history').onclick = () => {
  const list = store.list();
  const box = message('Configuration history', ...(list.length ? list.map((v, i) => h('div', { className: 'row' },
    h('span', { className: 'chip', textContent: 'v' + v.number }), h('div', {}, h('b', { textContent: v.what }), h('small', { textContent: v.when })),
    i === 0 ? h('small', { textContent: 'Current' }) : button('Restore', () => { store.restore(v.number); draft = copy(store.data.llm ? store.data : DEFAULTS); redraw(); box.close(); }))) : [note('No saved change yet.')]),
    ...(list.length ? [button('Restore the original settings', () => { store.restore(0); draft = { ...copy(DEFAULTS), users: draft.users }; redraw(); box.close(); })] : []));
};
window.addEventListener('beforeunload', event => { if (dirty()) event.preventDefault(); });
document.querySelector('.gear').onclick = event => event.currentTarget.setAttribute('aria-expanded', document.body.classList.toggle('show-sky'));
redraw();
