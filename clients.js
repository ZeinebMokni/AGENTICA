// Sidebar wave + Clients windows. All clients and projects below are INVENTED examples.
const STEPS = ['Application', 'Allocation', 'Payment', 'Staking', 'Contract'];

// project: [ref, title, activity, zone, lot, surface m², investment DT, jobs, current step (0-4, 5 = finished), filing date]
const CLIENTS = [
  { name: 'Company Example Olivia', ref: 'CL-2026-001', date: '12/01/2026', sector: 'Food processing', region: 'Sousse', contact: 'Mr Example A', projects: [
    ['PR-101', 'Olive oil mill', 'Olive oil processing', 'Enfidha', '14', 3000, 850000, 24, 2, '20/01/2026'],
    ['PR-102', 'Packaging', 'Bottling', 'Kondar', '7', 1500, 320000, 11, 0, '03/09/2026']] },
  { name: 'Workshop Example Textile', ref: 'CL-2026-002', date: '05/02/2026', sector: 'Textile', region: 'Monastir', contact: 'Ms Example B', projects: [
    ['PR-201', 'Garment making', 'Workwear', 'Ras El Marj', '37', 3100, 640000, 60, 5, '11/02/2026']] },
  { name: 'Example Mechanics', ref: 'CL-2026-003', date: '18/03/2026', sector: 'Mechanics', region: 'Nabeul', contact: 'Mr Example C', projects: [
    ['PR-301', 'Machining workshop', 'Metal parts', 'Soliman', '22', 2200, 510000, 18, 3, '25/03/2026'],
    ['PR-302', 'Warehouse', 'Parts storage', 'Korba', '9', 1000, 180000, 5, 1, '14/06/2026'],
    ['PR-303', 'Extension', 'Second line', 'Béni Khalled', '39', 3000, 900000, 30, 0, '02/11/2026']] },
  { name: 'Example Northern Fisheries', ref: 'CL-2026-004', date: '02/05/2026', sector: 'Fisheries', region: 'Bizerte', contact: 'Ms Example D', projects: [
    ['PR-401', 'Cannery', 'Canned sardines', 'Utique', '5', 4200, 1200000, 75, 1, '10/05/2026'],
    ['PR-402', 'Cold room', 'Freezing', 'Menzel Bourguiba', '18', 1200, 400000, 9, 4, '21/05/2026']] },
  { name: 'Example Wood Craft', ref: 'CL-2026-005', date: '27/08/2026', sector: 'Crafts', region: 'Kairouan', contact: 'Mr Example E', projects: [
    ['PR-501', 'Joinery', 'Wooden furniture', 'Sbikha', '88', 500, 90000, 6, 0, '30/08/2026']] },
];

// small DOM builder: text is always inserted as text, never as HTML
function h(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child !== null));
  return node;
}
const number = value => value.toLocaleString('en-GB');
const indexed = (node, i) => (node.style.setProperty('--i', i), node);
const initials = name => name.split(' ').slice(-2).map(word => word[0]).join('').toUpperCase();
const statusOf = step => step >= STEPS.length ? h('span', { className: 'status done', textContent: 'Contract signed' })
  : h('span', { className: 'status' + (step === 0 ? ' wait' : ''), textContent: STEPS[step] + ' in progress' });

function openWindow(size, title, subtitle, content, extra = null) {
  const close = h('button', { className: 'close', type: 'button', textContent: '×', ariaLabel: 'Close' });
  const dialog = h('dialog', { className: 'win ' + size },
    h('header', {}, h('div', {}, h('h2', { textContent: title }), h('p', { textContent: subtitle })),
      h('span', { className: 'demo-tag', textContent: 'Example data' }), extra, close),
    h('div', { className: 'rule' }),
    h('div', { className: 'body' }, content));
  close.onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };  // click outside
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

function showClients() {
  const rows = CLIENTS.map((client, i) => indexed(h('tr', {},
    h('td', {}, h('div', { className: 'who' }, h('i', { textContent: initials(client.name) }),
      h('div', {}, client.name, h('small', { textContent: client.contact })))),
    h('td', { textContent: client.ref }),
    h('td', { textContent: client.date }),
    h('td', { textContent: client.sector }),
    h('td', { textContent: client.region }),
    h('td', {}, h('button', { className: 'count', type: 'button', textContent: client.projects.length,
      ariaLabel: `See the ${client.projects.length} projects of ${client.name}`, onclick: () => showProjects(client) })),
    h('td', { textContent: number(client.projects.reduce((sum, p) => sum + p[6], 0)) + ' DT' }),
  ), i));
  const head = ['Client', 'Ref.', 'Date', 'Sector', 'Governorate', 'Projects', 'Investment'];
  const search = h('input', { type: 'search', placeholder: 'Search for a client…', ariaLabel: 'Search for a client' });
  search.oninput = () => rows.forEach(row => row.hidden = !row.textContent.toLowerCase().includes(search.value.toLowerCase()));
  openWindow('', 'Our clients', `${CLIENTS.length} clients · click a number of projects`,
    h('table', {}, h('thead', {}, h('tr', {}, ...head.map(textContent => h('th', { textContent })))), h('tbody', {}, ...rows)), search);
}

function showProjects(client) {
  // each project is an administrative file: a cardboard folder showing only its number and title
  const folders = client.projects.map(project => {
    const [ref, title] = project;
    return h('button', { className: 'folder', type: 'button', onclick: () => showProject(client, project),
      ariaLabel: `Open file ${ref}, ${title}` },
      h('span', { className: 'tab', textContent: ref }),
      h('span', { className: 'back' }),
      h('span', { className: 'paper' }),
      h('span', { className: 'cover' }, h('b', { className: 'label', textContent: title })));
  });
  folders.forEach(indexed);
  openWindow('medium', client.name, `${client.projects.length} file(s) · ${client.ref}`, h('div', { className: 'folders' }, ...folders));
}

function showProject(client, [ref, title, activity, zone, lot, surface, investment, jobs, step, filed]) {
  const facts = [['Client', client.name], ['Activity', activity], ['Zone', zone], ['Lot', lot], ['Area', number(surface) + ' m²'],
    ['Investment', number(investment) + ' DT'], ['Planned jobs', jobs], ['Filing date', filed]]
    .map(([label, value], i) => indexed(h('div', { className: 'fact' }, h('small', { textContent: label }), String(value)), i));
  const steps = STEPS.map((textContent, i) => indexed(h('li', { textContent, className: i < step ? 'done' : i === step ? 'now' : '' }), i));
  openWindow('small', title, `${ref} · file progress`,
    h('div', {}, h('div', { className: 'facts' }, ...facts), h('ol', { className: 'steps' }, ...steps)));
}

// ---- sidebar: make the items swell as the cursor passes
const items = [...document.querySelectorAll('aside .nav')];

const sidebar = document.querySelector('aside');
sidebar.addEventListener('mousemove', event => items.forEach(item => {
  const box = item.getBoundingClientRect();
  const distance = Math.abs(event.clientY - (box.top + box.height / 2));
  item.style.setProperty('--s', (1 + Math.max(0, 1 - distance / 110) * 0.1).toFixed(3));
}));
sidebar.addEventListener('mouseleave', () => items.forEach(item => item.style.removeProperty('--s')));
