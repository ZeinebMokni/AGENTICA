// Five smart tools. Uses CLIENTS, STEPS, h, number, openWindow, showProject from clients.js.
// Everything here is based on INVENTED example data and simple, visible rules (no AI model yet).
const TODAY = new Date(2026, 10, 28);           // fixed demo date: 28/11/2026
const DEADLINE_MONTHS = 4;                      // demo rule: 4 months after the allocation letter

const LETTERS = { 'PR-101': [2026, 7, 5], 'PR-301': [2026, 7, 20], 'PR-302': [2026, 8, 15], 'PR-401': [2026, 6, 25], 'PR-402': [2026, 8, 30] };

// region: [latitude, longitude, requests, lots available]  (example figures)
const DEMAND = { Sfax: [34.74, 10.76, 42, 3], Sousse: [35.83, 10.64, 31, 12], Nabeul: [36.45, 10.73, 24, 20], Bizerte: [37.27, 9.87, 18, 5],
  Monastir: [35.77, 10.83, 15, 16], Kairouan: [35.68, 10.10, 11, 25], Gabès: [33.88, 10.10, 9, 14], 'Béja': [36.73, 9.18, 7, 2] };

const FREE_LOTS = [
  { lot: 'Lot 12', zone: 'Enfidha', region: 'Sousse', surface: 3100, price: 217000 },
  { lot: 'Lot 7', zone: 'Utique', region: 'Bizerte', surface: 1250, price: 62000 },
  { lot: 'Lot 41', zone: 'Sbikha', region: 'Kairouan', surface: 520, price: 17000 }];

const WAITING = [
  { name: 'Example Applicant F', activity: 'Biscuit factory', region: 'Sousse', surface: 3000, budget: 250000 },
  { name: 'Example Applicant G', activity: 'Packaging', region: 'Sousse', surface: 2000, budget: 150000 },
  { name: 'Example Applicant H', activity: 'Cannery', region: 'Bizerte', surface: 1200, budget: 90000 },
  { name: 'Example Applicant I', activity: 'Joinery', region: 'Kairouan', surface: 500, budget: 25000 }];

const allProjects = () => CLIENTS.flatMap(client => client.projects.map(project => ({ client, project })));
const dateText = date => date.toLocaleDateString('en-GB');

// ---- 2. deadline watch
function deadlines() {
  return allProjects().filter(({ project }) => LETTERS[project[0]] && project[8] < STEPS.length).map(item => {
    const [year, month, day] = LETTERS[item.project[0]];
    const due = new Date(year, month + DEADLINE_MONTHS, day);
    const days = Math.round((due - TODAY) / 86400000);
    const level = days < 0 ? 'late' : days <= 30 ? 'soon' : 'fine';
    return { ...item, letter: new Date(year, month, day), due, days, level };
  }).sort((a, b) => a.days - b.days);
}

function draftWindow(title, text) {
  const area = h('textarea', { className: 'draft', value: text, rows: 8, ariaLabel: 'Message to review' });
  const state = h('p', { className: 'why', textContent: 'Nothing is sent automatically.' });
  const approve = h('button', { className: 'act', type: 'button', textContent: 'Approve the message' });
  approve.onclick = () => { approve.disabled = area.readOnly = true; state.textContent = '✔ Approved. Demonstration: no message was sent.'; };
  openWindow('small', title, 'Draft prepared by Dalila, to be checked by an agent', h('div', {}, area, state, approve));
}

function showDeadlines() {
  const rows = deadlines().map((d, i) => {
    const [ref, title] = d.project;
    const count = d.days < 0 ? `${-d.days} days late` : `${d.days} days left`;
    const remind = h('button', { className: 'act', type: 'button', textContent: 'Prepare a reminder', onclick: () => draftWindow(`Reminder ${ref}`,
      `Hello,\n\nYour file ${ref} (${title}) is at the “${STEPS[d.project[8]]}” step.\n` +
      `${d.days < 0 ? 'The deadline of ' + dateText(d.due) + ' has passed.' : 'The deadline is ' + dateText(d.due) + '.'}\n` +
      'Please complete your file or contact AFI.\n\nKind regards,\nIndustrial Land Agency') });
    return indexed(h('div', { className: 'row ' + d.level },
      h('span', { className: 'countdown', textContent: count }),
      h('div', {}, h('b', { textContent: `${ref} · ${title}` }), h('small', { textContent: d.client.name }),
        h('small', { className: 'why', textContent: `Why: letter of ${dateText(d.letter)} + ${DEADLINE_MONTHS} months = ${dateText(d.due)}` })),
      remind), i);
  });
  openWindow('medium', 'Deadline watch', `As of ${dateText(TODAY)} · demonstration rule to confirm with AFI`, h('div', { className: 'rows' }, ...rows));
}

// ---- 4. smart matching
function score(lot, wish) {
  const reasons = [];
  let points = 0;
  if (lot.region === wish.region) { points += 50; reasons.push('same governorate (+50)'); }
  const gap = Math.abs(lot.surface - wish.surface) / wish.surface;
  const fit = Math.max(0, Math.round(30 * (1 - gap * 2)));
  if (fit) { points += fit; reasons.push(`similar area (+${fit})`); }
  if (lot.price <= wish.budget) { points += 20; reasons.push('within budget (+20)'); }
  return { wish, points, reasons };
}
const matches = lot => WAITING.map(wish => score(lot, wish)).filter(m => m.points >= 60).sort((a, b) => b.points - a.points);

function showMatching() {
  const blocks = FREE_LOTS.map((lot, i) => indexed(h('section', { className: 'match' },
    h('h3', { textContent: `${lot.lot} · ${lot.zone} (${lot.region}) · ${number(lot.surface)} m² · ${number(lot.price)} DT` }),
    ...(matches(lot).length ? matches(lot).map(m => h('div', { className: 'row fine' },
      h('span', { className: 'countdown', textContent: m.points + ' %' }),
      h('div', {}, h('b', { textContent: `${m.wish.name} · ${m.wish.activity}` }), h('small', { className: 'why', textContent: 'Why: ' + m.reasons.join(', ') })),
      h('button', { className: 'act', type: 'button', textContent: 'Notify', onclick: () => draftWindow('Lot proposal',
        `Hello,\n\nA lot that may suit your project “${m.wish.activity}” has been reported: ${lot.lot}, ${lot.zone} zone, ${number(lot.surface)} m².\n` +
        'Its availability and price are still to be confirmed. This is not a reservation.\n\nKind regards,\nIndustrial Land Agency') })))
      : [h('p', { className: 'why', textContent: 'No matching applicant.' })])), i));
  openWindow('medium', 'Smart matching', 'Freed lots (examples) and waiting applicants', h('div', {}, ...blocks));
}

// ---- 3. unmet demand
const unmet = () => Object.entries(DEMAND).map(([region, [lat, lng, asked, free]]) => ({ region, lat, lng, asked, free, gap: Math.max(0, asked - free) }))
  .sort((a, b) => b.gap - a.gap);

function showDemand(only = null) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (tag, attributes, text = '') => {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    node.textContent = text;
    return node;
  };
  const map = svg('svg', { viewBox: '0 0 300 420', class: 'demand-map', role: 'img', 'aria-label': 'Schematic map of unmet demand' });
  const list = unmet().filter(r => !only || r.region === only);
  list.forEach((r, i) => {
    const x = (r.lng - 8.6) * 100 + 20, y = (37.5 - r.lat) * 100 + 25;
    const color = r.gap >= 20 ? '#E94E1B' : r.gap > 0 ? '#FFED00' : '#008D36';
    const bubble = svg('circle', { cx: x, cy: y, r: 7 + Math.sqrt(r.gap) * 4, fill: color, 'fill-opacity': .75, stroke: '#fff', class: 'bubble-dot' });
    bubble.style.animationDelay = `${i * .2}s`;
    map.append(bubble, svg('text', r.region === 'Monastir' ? { x: x + 16, y: y + 22, 'text-anchor': 'middle' } : { x, y: y + (r.gap ? 4 : -12), 'text-anchor': 'middle' }, r.region));
  });
  const rows = list.map((r, i) => indexed(h('tr', {}, h('td', { textContent: r.region }), h('td', { textContent: r.asked }),
    h('td', { textContent: r.free }), h('td', {}, h('span', { className: 'status' + (r.gap >= 20 ? ' wait' : r.gap ? '' : ' done'), textContent: r.gap || 'covered' }))), i));
  openWindow('', 'Unmet demand', 'Requests minus available lots, by governorate · schematic map',
    h('div', { className: 'split' }, map, h('div', {}, h('table', {}, h('thead', {}, h('tr', {},
      ...['Governorate', 'Requests', 'Free lots', 'Shortfall'].map(textContent => h('th', { textContent })))), h('tbody', {}, ...rows)),
      h('p', { className: 'why', textContent: 'Red: shortfall of 20 or more. Yellow: shortfall. Green: demand covered.' }))));
}

// ---- 1. daily briefing
function briefingLines() {
  const list = deadlines(), top = unmet()[0];
  const late = list.filter(d => d.level === 'late').length, soon = list.filter(d => d.level === 'soon').length;
  return [
    [`${late} file(s) late and ${soon} due within 30 days.`, showDeadlines],
    [`${allProjects().filter(a => a.project[8] === 0).length} new application(s) to process.`, () => showResults('New applications', allProjects().filter(a => a.project[8] === 0))],
    [`${FREE_LOTS.filter(lot => matches(lot).length).length} freed lot(s) interest waiting applicants.`, showMatching],
    [`Highest unmet demand: ${top.region}, ${top.gap} requests without a lot.`, () => showDemand()],
  ];
}

function showBriefing() {
  const lines = briefingLines();
  const speak = h('button', { className: 'act', type: 'button', textContent: '🔊 Listen' });
  if (!window.speechSynthesis) speak.hidden = true;
  speak.onclick = () => {
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance('Hello, here is today’s briefing. ' + lines.map(line => line[0].replaceAll('(s)', 's')).join(' '));
    voice.lang = 'en-US';
    speechSynthesis.speak(voice);
  };
  openWindow('small', 'Dalila’s daily briefing', `${dateText(TODAY)} · click a line to act`,
    h('div', { className: 'rows' }, ...lines.map(([text, open], i) => indexed(h('button', { className: 'brief', type: 'button', onclick: open },
      h('i', { textContent: i + 1 }), text), i)), speak));
}

// ---- 5. ask your dashboard (keyword rules)
const plain = text => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function showResults(title, items) {
  openWindow('medium', title, `${items.length} file(s) found`, items.length
    ? h('div', { className: 'rows' }, ...items.map(({ client, project }, i) => indexed(h('button', { className: 'brief', type: 'button', onclick: () => showProject(client, project) },
      h('i', { textContent: i + 1 }), `${project[0]} · ${project[1]} · ${client.name} · ${project[3]} (${client.region})`), i)))
    : h('p', { textContent: 'No matching file.' }));
}

function ask(question) {
  const q = plain(question).trim();
  if (!q) return;
  if (/briefing|summary|today/.test(q)) return showBriefing();
  if (/late|overdue|deadline|delay|urgent/.test(q)) return showDeadlines();
  if (/match|free lot|freed|compatible/.test(q)) return showMatching();
  if (/unmet|shortfall|shortage/.test(q)) return showDemand();
  const region = Object.keys(DEMAND).find(r => q.includes(plain(r)));
  const sector = CLIENTS.map(c => c.sector).find(s => q.includes(plain(s)));
  const client = CLIENTS.find(c => q.includes(plain(c.name.split(' ').at(-1))) || q.includes(plain(c.ref)));
  if (region && /demand|request/.test(q) && !sector) return showDemand(region);
  if (region || sector || client) {
    const found = allProjects().filter(a => (!region || a.client.region === region) && (!sector || a.client.sector === sector) && (!client || a.client === client));
    return showResults('Result: ' + [client?.name, sector, region].filter(Boolean).join(' · '), found);
  }
  if (/client/.test(q)) return showClients();
  if (/demand|request/.test(q)) return showDemand();
  openWindow('small', 'I did not understand', 'Try for example:', h('div', { className: 'rows' },
    ...['textile projects in Monastir', 'late files', 'demand in Sfax', 'today briefing'].map((textContent, i) =>
      indexed(h('button', { className: 'brief', type: 'button', textContent, onclick: () => ask(textContent) }), i))));
}

// ---- top bar
const input = h('input', { type: 'search', placeholder: 'Ask: “textile projects in Monastir”', ariaLabel: 'Ask the dashboard' });
const form = h('form', { className: 'ask' }, input);
form.onsubmit = event => { event.preventDefault(); ask(input.value); };

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Recognition) {
  let consent = false;
  const listen = () => {
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.onresult = event => { input.value = event.results[0][0].transcript; ask(input.value); };
    recognition.onerror = () => { input.value = ''; input.placeholder = 'Microphone unavailable, type your request'; };
    recognition.onend = () => mic.classList.remove('on');
    mic.classList.add('on');
    recognition.start();
  };
  const mic = h('button', { type: 'button', className: 'mic', textContent: '🎤', ariaLabel: 'Ask by voice' });
  mic.onclick = () => {
    if (consent) return listen();
    const accept = h('button', { className: 'act', type: 'button', textContent: 'I accept and speak' });
    accept.onclick = () => { consent = true; accept.closest('dialog').close(); listen(); };
    openWindow('small', 'Use the microphone?', 'Your consent is required', h('div', {},
      h('p', { textContent: 'The browser’s speech recognition may send your voice to its provider for transcription. This dashboard does not keep the audio.' }), accept));
  };
  form.append(mic);
}
form.append(h('button', { type: 'submit', textContent: 'Ask' }));

const tool = (label, action, count = 0) => h('button', { type: 'button', className: 'tool', onclick: action }, label,
  count ? h('em', { textContent: count }) : null);
// Only the unmet demand view is shown: briefing, deadlines, matching and the client search are not in the specification.
document.body.append(h('nav', { className: 'smartbar', ariaLabel: 'Smart tools' },
  h('div', { className: 'tools' }, tool('🗺️ Unmet demand', () => showDemand()))));
