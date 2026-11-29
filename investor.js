// Investor space, front end only. First choose a project, then follow it in four steps.
// Everything is EXAMPLE data kept in this browser; nothing is sent to AFI.
const STAGES = ['Application', 'Allocation', 'Payment', 'Boundaries', 'Contract'];
const NEXT_ACTION = ['', 'Wait for the committee’s answer. Nothing to send today.', 'Pay the lot price within the time given in your allocation letter.',
  'Attend the boundary marking with AFI’s surveyor.', 'Read and sign the sale contract.'];
// summarised from AFI's sheet for coastal zones and Greater Tunis: check the official list before relying on it
const DOCUMENTS = ['Acquisition application form', 'Acquisition confirmation', 'Report justifying the requested area',
  'Economic and technical study', 'APII project declaration certificate', 'Copy of identity card / company documents'];
const ACTIVITIES = ['Olive oil', 'Food industry', 'Textile', 'Fishing', 'Mechanics', 'Electronics', 'Building materials', 'Wood and furniture', 'Other'];
const REGIONS = ['Any region', 'Sousse', 'Nabeul', 'Bizerte', 'Kairouan'];
const LOTS = {                                   // example lots
  enfidha: { name: 'Enfidha · lot 12', region: 'Sousse', area: 3100, price: 70, port: 35, motorway: 4 },
  soliman: { name: 'Soliman · lot 22', region: 'Nabeul', area: 2200, price: 100, port: 30, motorway: 9 },
  kondar: { name: 'Kondar · lot 7', region: 'Sousse', area: 1500, price: 55, port: 28, motorway: 2 },
  utique: { name: 'Utique · lot 5', region: 'Bizerte', area: 4200, price: 50, port: 48, motorway: 6 },
  sbikha: { name: 'Sbikha · lot 41', region: 'Kairouan', area: 520, price: 32, port: 90, motorway: 12 },
};
const STEPS = [['tracking', 'Tracking', 'Projects and requests'], ['favourites', 'Favourites', 'Lots you like'],
  ['conversations', 'Conversations', 'Pick up where you left'], ['request', 'Acquisition request', 'Confirm before sending']];
const KEY = 'dalila-investor-v2';

const blank = fields => ({ stage: 0, docs: [], favourites: [], compare: [], conversations: [], requests: [], budget: '', jobs: '', investment: '', lot: '', ...fields });
const demo = () => ({ current: null, step: 'tracking', projects: [
  blank({ id: 1, name: 'Olive oil unit', activity: 'Olive oil', area: '3000', region: 'Sousse', budget: '250000', lot: 'enfidha', docs: [0, 5],
    favourites: [['enfidha', 'Close to the motorway'], ['kondar', 'Near the port']],
    conversations: [
      { id: 1, date: '25 Nov 2026', title: 'About 3,000 m² for olive oil', seen: 'Enfidha lot 12, Kondar lot 7', open: 'Is gas available on the lot?' },
      { id: 2, date: '18 Nov 2026', title: 'Which papers for the application?', seen: 'Document list', open: 'Economic study not started' }] }),
  blank({ id: 2, name: 'Packaging workshop', activity: 'Other', area: '1500', region: 'Nabeul', stage: 2, docs: [0, 1, 2, 3, 4, 5], lot: 'soliman',
    requests: [{ ref: 'DEMO-104522', date: '12/08/2026', lot: 'Soliman · lot 22' }] }),
] });

let state = demo();
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} document.dispatchEvent(new Event('investor-save')); };
const project = () => state.projects.find(p => p.id === state.current);
const update = () => { save(); draw(); };

function h(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child !== null && child !== '' && child !== false));
  return node;
}
const button = (textContent, onclick, className = 'solid') => h('button', { type: 'button', textContent, onclick, className });
const number = value => Number(value).toLocaleString('en-GB');
const panel = (title, ...content) => h('section', { className: 'card' }, h('h2', { textContent: title }), ...content);
const choice = (options, value) => {
  const select = h('select', {}, ...options.map(([v, textContent]) => h('option', { value: v, textContent })));
  select.value = value;
  return select;
};
const field = (label, input, note = '') => h('label', {}, h('span', {}, label, note && h('em', { textContent: note })), input);

function dialog(title, ...content) {
  const box = h('dialog');
  const close = button('×', () => box.close(), 'close');
  close.setAttribute('aria-label', 'Close');
  box.append(close, h('h2', { textContent: title }), ...content.filter(Boolean));
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
  return box;
}

// ---------- first screen: which project? ----------
// One calm card: pick with a click, sensible defaults, optional things marked, nothing is sent.
const ICONS_BY_ACTIVITY = { 'Olive oil': '🫒', 'Food industry': '🍞', Textile: '🧵', Fishing: '🐟', Mechanics: '⚙️', Electronics: '💡', 'Building materials': '🧱', 'Wood and furniture': '🪵', Other: '✨' };
function chooser() {
  if (!state.creating && state.projects.length) {
    return [h('div', { className: 'intro' }, h('h1', { textContent: 'Which project are you working on?' }),
      h('p', { textContent: 'Choose a project in “My projects” and Dalila adapts everything to it.' }))];
  }
  const name = h('input', { required: true, maxLength: 60, placeholder: 'e.g. Biscuit factory' });
  let activity = '';
  const progress = h('i');
  const count = h('span', { textContent: 'Step 1 of 2' });
  let typed = false;
  name.oninput = () => { typed = name.value.trim() !== ''; ready(); };
  const area = h('input', { type: 'number', required: true, min: 100, max: 1000000, placeholder: 'm²' });
  const region = choice(REGIONS.map(r => [r, r]), REGIONS[0]);
  const budget = h('input', { type: 'number', min: 0, placeholder: 'DT' });
  const start = h('button', { className: 'solid go', textContent: 'Start this project →' });
  // the bar already shows some progress, and fills as each answer is given
  function ready() {
    const done = [activity, area.value, name.value.trim()].filter(Boolean).length;
    progress.style.width = 12 + done * 29 + '%';
    count.textContent = activity ? 'Step 2 of 2' : 'Step 1 of 2';
    start.classList.toggle('ready', done === 3);
  }
  const tiles = ACTIVITIES.map(a => {
    const radio = h('input', { type: 'radio', name: 'activity', value: a, required: true });
    radio.onchange = () => {
      activity = a;
      if (!typed) name.value = a === 'Other' ? '' : `My ${a.toLowerCase()} project`;      // a suggestion they can change
      details.classList.add('open');
      ready();
    };
    return h('label', { className: 'tile-choice' }, radio, h('b', { textContent: ICONS_BY_ACTIVITY[a] }), h('span', { textContent: a }));
  });
  const sizes = h('div', { className: 'sizes' }, ...[500, 1000, 3000, 5000].map(v => h('button', { type: 'button', textContent: `${number(v)} m²`, onclick: () => { area.value = v; ready(); } })));
  area.oninput = ready;
  const details = h('div', { className: 'details' },
    h('div', { className: 'row3' }, field('Area needed (m²)', area), field('Preferred region', region), field('Land budget (DT)', budget, 'optional')),
    sizes, field('Project name', name), start,
    h('p', { className: 'calm-note', textContent: '🔒 Nothing is sent to AFI. You confirm every request yourself.' }));
  const form = h('form', {}, h('p', { className: 'question', textContent: 'What would you like to make?' }), h('div', { className: 'choices-grid' }, ...tiles), details);
  form.onsubmit = event => {
    event.preventDefault();
    if (!activity || !name.value.trim()) return;
    const id = Math.max(0, ...state.projects.map(p => p.id)) + 1;
    state.projects.push(blank({ id, name: name.value.trim(), activity, area: area.value, region: region.value, budget: budget.value }));
    state.current = id;
    state.creating = false;
    state.step = 'tracking';
    update();
  };
  ready();
  return [h('section', { className: 'card welcome' },
    h('div', { className: 'welcome-head' }, h('h1', { textContent: 'Let’s start your project' }), count),
    h('div', { className: 'meter' }, progress), form)];
}

// ---------- step 1: tracking ----------
function tracking(p) {
  const missing = DOCUMENTS.map((name, i) => ({ name, i })).filter(d => !p.docs.includes(d.i));
  const road = h('ol', { className: 'road' }, ...STAGES.map((textContent, i) => h('li', { textContent, className: i < p.stage ? 'done' : i === p.stage ? 'here' : '' })));
  const action = p.stage > 0 ? [h('p', { className: 'big', textContent: NEXT_ACTION[p.stage] })]
    : missing.length ? [h('p', { className: 'big', textContent: `Add: ${missing[0].name}` }), h('p', { className: 'sub', textContent: `${missing.length} document(s) left. One at a time is enough.` }),
      button('✓ I have this document', () => { p.docs.push(missing[0].i); update(); })]
      : [h('p', { className: 'big', textContent: 'Your documents are ready.' }), button('Prepare my request →', () => go('request'))];
  const folder = h('details', { className: 'folder' }, h('summary', { textContent: `📁 Documents: ${p.docs.length} of ${DOCUMENTS.length}` }),
    ...DOCUMENTS.map((name, i) => {
      const check = h('input', { type: 'checkbox', checked: p.docs.includes(i) });
      check.onchange = () => { p.docs = check.checked ? [...p.docs, i] : p.docs.filter(x => x !== i); update(); };
      return h('label', {}, check, name);
    }));
  return [
    panel('Where your project stands', road, button('Demo: preview the next stage ▶', () => { p.stage = (p.stage + 1) % STAGES.length; update(); }, 'ghost small')),
    h('div', { className: 'cols' },
      panel('What do I do now?', ...action, folder),
      panel('My requests', p.requests.length
        ? h('table', {}, h('thead', {}, h('tr', {}, ...['Reference', 'Date', 'Lot', 'Status'].map(textContent => h('th', { textContent })))),
          h('tbody', {}, ...p.requests.map(r => h('tr', {}, h('td', { textContent: r.ref }), h('td', { textContent: r.date }), h('td', { textContent: r.lot }),
            h('td', {}, h('span', { className: 'chip', textContent: 'Demo only' }))))))
        : h('p', { className: 'sub', textContent: 'No request yet for this project.' }))),
  ];
}

// ---------- step 2: favourites ----------
// why a lot suits THIS project, with simple visible rules
function fit(lot, p) {
  const reasons = [];
  if (lot.area >= p.area * .9 && lot.area <= p.area * 1.5) reasons.push('area fits');
  if (p.region === lot.region) reasons.push('preferred region');
  if (p.budget && lot.area * lot.price <= p.budget) reasons.push('within budget');
  return reasons;
}

function favourites(p) {
  const liked = id => p.favourites.find(f => f[0] === id);
  const sorted = Object.entries(LOTS).sort((a, b) => Boolean(liked(b[0])) - Boolean(liked(a[0])) || fit(b[1], p).length - fit(a[1], p).length);
  const cards = sorted.map(([id, lot]) => {
    const favourite = liked(id), reasons = fit(lot, p);
    const heart = button(favourite ? '♥' : '♡', () => {
      p.favourites = favourite ? p.favourites.filter(f => f[0] !== id) : [...p.favourites, [id, '']];
      p.compare = p.compare.filter(x => x !== id || !favourite);
      update();
    }, 'heart' + (favourite ? ' on' : ''));
    heart.setAttribute('aria-label', `${favourite ? 'Remove from' : 'Add to'} favourites: ${lot.name}`);
    const nodes = [heart, h('b', { textContent: lot.name }), h('small', { textContent: `${lot.region} · ${number(lot.area)} m² · ${lot.price} DT/m²` }),
      h('div', {}, ...(reasons.length ? reasons.map(textContent => h('span', { className: 'chip good', textContent })) : [h('span', { className: 'chip', textContent: 'less suited' })]))];
    if (favourite) {
      const note = h('input', { value: favourite[1], maxLength: 60, placeholder: 'Why did I like it?' });
      note.setAttribute('aria-label', `Why I like ${lot.name}`);
      note.onchange = () => { favourite[1] = note.value.trim(); save(); };
      const check = h('input', { type: 'checkbox', checked: p.compare.includes(id) });
      check.onchange = () => { p.compare = check.checked ? [...p.compare, id].slice(-2) : p.compare.filter(x => x !== id); update(); };
      nodes.push(note, h('label', { className: 'inline' }, check, 'Compare'), button('Choose for my request', () => { p.lot = id; go('request'); }, 'ghost small'));
    }
    return h('div', { className: 'lot-card' + (favourite ? ' liked' : '') }, ...nodes);
  });
  let duel = h('p', { className: 'sub', textContent: 'Tick “Compare” on two favourites to see them side by side.' });
  if (p.compare.length === 2) {
    const [a, b] = p.compare.map(id => LOTS[id]);
    const rows = [['Area', 'area', 'm²', 1], ['Price', 'price', 'DT/m²', -1], ['To the port', 'port', 'km', -1], ['To the motorway', 'motorway', 'km', -1]]
      .map(([label, key, unit, sign]) => h('tr', {}, h('th', { textContent: label }),
        ...[[a, b], [b, a]].map(([x, y]) => h('td', { className: (x[key] - y[key]) * sign > 0 ? 'win' : '', textContent: `${number(x[key])} ${unit}` }))));
    duel = h('table', {}, h('thead', {}, h('tr', {}, h('th'), h('th', { textContent: a.name }), h('th', { textContent: b.name }))), h('tbody', {}, ...rows));
  }
  return [panel(`Lots for “${p.name}”`, h('p', { className: 'sub', textContent: 'Sorted for this project. Example lots: availability and prices to confirm with AFI.' }), h('div', { className: 'lots' }, ...cards)),
    panel('Compare', duel)];
}

// ---------- step 3: conversations ----------
function conversations(p) {
  if (!p.conversations.length) return [panel('Conversations', h('p', { className: 'big', textContent: 'No conversation yet for this project.' }),
    button('Talk to Dalila →', () => focusChat()))];
  const [last] = p.conversations;
  const resume = c => {
    const box = dialog(c.title, h('p', { textContent: `Seen: ${c.seen}` }), h('p', { textContent: `Still open: ${c.open}` }),
      button('Continue in the chat →', () => { box.close(); focusChat(c.open !== '—' ? c.open : c.title); }));
  };
  return [panel('Last time, you were looking at…', h('p', { className: 'big', textContent: last.title }),
    h('p', { textContent: `Still open: ${last.open}` }), button('Continue ▶', () => resume(last))),
    panel('History', h('ol', { className: 'timeline' }, ...p.conversations.map(c => h('li', {}, h('small', { textContent: c.date }),
      button(c.title, () => resume(c), 'link'),
      button('Delete', () => { if (confirm(`Delete the conversation “${c.title}”?`)) { p.conversations = p.conversations.filter(x => x.id !== c.id); update(); } }, 'link danger')))))];
}

// ---------- step 4: request, rehearsed then confirmed by press and hold ----------
function request(p) {
  const activity = h('input', { value: p.activity === 'Other' ? p.name : p.activity, required: true, maxLength: 80 });
  const area = h('input', { type: 'number', value: p.area, required: true, min: 100 });
  const lot = choice([['', 'Choose a lot…'], ...Object.entries(LOTS).map(([id, l]) => [id, l.name])], p.lot);
  lot.required = true;
  const jobs = h('input', { type: 'number', value: p.jobs, min: 0 });
  const investment = h('input', { type: 'number', value: p.investment, min: 0 });
  const form = h('form', { className: 'fields two' }, field('Activity', activity, 'from your project'), field('Area (m²)', area, 'from your project'),
    field('Lot', lot, p.lot ? 'your choice' : ''), field('Planned jobs', jobs, 'optional'), field('Investment (DT)', investment, 'optional'),
    h('button', { className: 'solid', textContent: 'Review what AFI would receive →' }));
  form.onsubmit = event => {
    event.preventDefault();
    Object.assign(p, { lot: lot.value, area: area.value, jobs: jobs.value, investment: investment.value });
    save();
    rehearse(p, [['Project', p.name], ['Activity', activity.value.trim()], ['Area', `${number(area.value)} m²`], ['Lot', LOTS[lot.value].name],
      ['Planned jobs', jobs.value || 'not provided'], ['Investment', investment.value ? `${number(investment.value)} DT` : 'not provided'],
      ['Documents ready', `${p.docs.length} of ${DOCUMENTS.length}`]]);
  };
  return [panel('Prepare my acquisition request', h('p', { className: 'sub', textContent: 'Pre-filled from your project. Nothing leaves without your confirmation.' }), form)];
}

function rehearse(p, lines) {
  const missing = DOCUMENTS.filter((_, i) => !p.docs.includes(i));
  const agree = h('input', { type: 'checkbox' });
  const hold = h('button', { type: 'button', className: 'hold', disabled: true }, h('i'), h('span', { textContent: 'Press and hold to confirm' }));
  agree.onchange = () => hold.disabled = !agree.checked;
  const box = dialog('Review: this is what AFI would receive',
    h('div', { className: 'sheet' }, ...lines.map(([label, value]) => h('p', {}, h('b', { textContent: label + ': ' }), value))),
    missing.length ? h('p', { className: 'warn', textContent: 'Still missing: ' + missing.join(', ') }) : null,
    h('label', { className: 'inline' }, agree, 'I have checked these details and I want to confirm.'),
    hold, h('p', { className: 'warn', textContent: 'Demonstration: nothing is sent to AFI.' }), button('← Change something', () => box.close(), 'link'));

  let timer = null;
  const start = () => {
    if (hold.disabled || timer) return;
    hold.classList.add('holding');
    timer = setTimeout(() => {
      p.requests.unshift({ ref: 'DEMO-' + String(Date.now()).slice(-6), date: new Date().toLocaleDateString('en-GB'), lot: LOTS[p.lot].name });
      box.close();
      go('tracking');
      dialog('✅ Confirmed', h('p', { textContent: `Reference ${p.requests[0].ref}. It now appears under “My requests”.` }),
        h('p', { className: 'warn', textContent: 'Demonstration only: this is not a real application. File the signed application with AFI.' }));
    }, 1500);
  };
  const cancel = () => { clearTimeout(timer); timer = null; hold.classList.remove('holding'); };
  hold.onpointerdown = start;
  hold.onpointerup = hold.onpointerleave = hold.onpointercancel = hold.onblur = cancel;
  hold.onkeydown = event => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); start(); } };
  hold.onkeyup = cancel;
  box.addEventListener('close', cancel);
}

// ---------- the workspace ----------
const VIEWS = { tracking, favourites, conversations, request };
function go(step) { state.step = step; update(); scrollTo({ top: 0 }); }

function workspace(p) {
  const index = STEPS.findIndex(s => s[0] === state.step);
  const nav = h('div', { className: 'pager' },
    index > 0 ? button(`← ${STEPS[index - 1][1]}`, () => go(STEPS[index - 1][0]), 'ghost')
      : index < 0 ? button('← Back to tracking', () => go('tracking'), 'ghost') : h('span'),
    index >= 0 && index < STEPS.length - 1 ?button(`Next: ${STEPS[index + 1][1]} →`, () => go(STEPS[index + 1][0])) : null);
  return [h('div', { className: 'title' }, h('h1', { textContent: p.name }), h('p', { textContent: `${p.activity} · ${number(p.area)} m² · ${p.region}` })),
    h('div', { className: 'view' }, ...VIEWS[state.step](p)), nav];
}

// the lot search on the real lots and the 10-question study are the visitor tools, opened in a window
function tool(name, title) {
  dialog(title, h('iframe', { className: 'tool-frame', src: 'visitor.html?embed=' + name, title })).classList.add('wide');
}

// ---------- sidebar: my projects, then what to open for the chosen one ----------
function sidebar(p) {
  const projects = state.projects.map((item, i) => {
    const entry = h('button', { type: 'button', className: 'side-project', onclick: () => { state.current = item.id; state.creating = false; state.step = 'tracking'; update(); } },
      h('i', { textContent: item.name.slice(0, 1).toUpperCase() }), h('span', {}, h('b', { textContent: item.name }), h('small', { textContent: STAGES[item.stage] })));
    entry.style.setProperty('--p', `${(item.stage + 1) * 72}deg`);
    entry.style.animationDelay = `${i * .08}s`;
    if (item.id === state.current) entry.setAttribute('aria-current', 'true');
    return entry;
  });
  const icons = { tracking: '🧭', favourites: '♥', conversations: '💬', request: '📨' };
  const counts = p ? { favourites: p.favourites.length, conversations: p.conversations.length, tracking: p.requests.length } : {};
  const menu = p ? [h('h3', { textContent: 'Open' }), ...STEPS.map(([key, title]) => {
    const entry = h('button', { type: 'button', className: 'side-step', onclick: () => go(key) }, h('i', { textContent: icons[key] }), title,
      counts[key] ? h('em', { textContent: counts[key] }) : null);
    if (key === state.step) entry.setAttribute('aria-current', 'page');
    return entry;
  }), h('button', { type: 'button', className: 'side-step', onclick: () => tool('find', 'Find a lot') }, h('i', { textContent: '🔎' }), 'Find a lot'),
    h('button', { type: 'button', className: 'side-step', onclick: () => tool('study', 'Project study') }, h('i', { textContent: '📝' }), 'Project study')] : [];
  const extras = p ? [['advantages', '🎁', 'My advantages'], ['services', '🏛️', 'AFI services'], ['notifications', '🔔', 'Notifications']].map(([key, icon, title]) => {
    const count = key === 'notifications' ? unread().length : 0;
    const entry = h('button', { type: 'button', className: 'side-step', onclick: () => go(key) }, h('i', { textContent: icon }), title, count ? h('em', { textContent: count }) : null);
    if (key === state.step) entry.setAttribute('aria-current', 'page');
    return entry;
  }) : [];
  if (p) menu.push(h('h3', { textContent: 'Help and news' }), ...extras);
  document.getElementById('side').replaceChildren(h('h3', { textContent: 'My projects' }), ...projects,
    button('＋ New project', () => { state.current = null; state.creating = true; update(); document.querySelector('#app form input').focus(); }, 'ghost small'),
    ...menu);
}

function draw() {
  const p = project();
  document.body.classList.toggle('choosing', !p);
  document.body.classList.toggle('first-project', !p && !state.projects.length);
  const open = Boolean(document.querySelector('.folder')?.open);
  document.getElementById('app').replaceChildren(...(p ? workspace(p) : chooser()));
  const folder = document.querySelector('.folder');
  if (folder) folder.open = open;
  sidebar(p);
  document.dispatchEvent(new Event('investor-draw'));
}

let visitor = '';
try { visitor = sessionStorage.getItem('dalila-name') || ''; } catch (e) {}
if (visitor) document.getElementById('greeting').textContent = 'Welcome, ' + visitor;
document.getElementById('reset').onclick = () => { state = demo(); update(); };

state.current = null;                       // each visit starts by choosing the project
state.creating = false;
// the first drawing waits until the extra sections and the chat are loaded
document.addEventListener('DOMContentLoaded', draw);
