// Five sidebar screens. Uses h, openWindow, indexed, items from clients.js and SERVICES from services-data.js.
// Service sheets are real AFI text; learning, sources and needs are EXAMPLES; nothing reaches a server.

// a window whose content can be redrawn after a click
function screen(size, title, subtitle, draw, example = true) {
  const box = h('div');
  const redraw = () => box.replaceChildren(...draw(redraw));
  openWindow(size, title, subtitle, box);
  if (!example) box.closest('dialog').querySelector('.demo-tag').remove();
  redraw();
}
const table = (head, rows) => h('table', {}, h('thead', {}, h('tr', {}, ...head.map(textContent => h('th', { textContent })))),
  h('tbody', {}, ...rows.map((cells, i) => indexed(h('tr', {}, ...cells.map(cell => h('td', {}, cell))), i))));
const tag = (text, kind = '') => h('span', { className: 'status ' + kind, textContent: text });
const action = (textContent, onclick) => h('button', { type: 'button', className: 'act', textContent, onclick });
const note = textContent => h('p', { className: 'why', textContent });

// ---- 1. learning journal
const LEARNED = [
  { date: '27/11/2026', add: 'Synonym “9at3a” → plot', origin: '4 separate conversations', check: 'Test set passed', state: 'Published' },
  { date: '26/11/2026', add: 'Phrase “papier lel banka” → mortgage', origin: '3 separate conversations', check: 'Source: sheet 19', state: 'Published' },
  { date: '25/11/2026', add: '“The lot costs 10 DT per m²”', origin: '1 visitor', check: 'Price from a visitor: forbidden', state: 'Rejected' },
  { date: '24/11/2026', add: 'Concept “cold room” → food processing', origin: '5 separate conversations', check: 'Ontology consistent', state: 'Published' },
  { date: '22/11/2026', add: 'Answer about a subsidy', origin: '3 separate conversations', check: 'No verifiable source', state: 'Rejected' }];

const learningStore = versioned('dalila-learning-en-v1');
const ORIGINAL_STATES = LEARNED.map(e => e.state);
const syncLearning = () => LEARNED.forEach((e, i) => { e.state = learningStore.data[i] || ORIGINAL_STATES[i]; });
function setState(entry, state) {
  const data = learningStore.data;
  data[LEARNED.indexOf(entry)] = state;
  learningStore.commit(`${state === 'Cancelled' ? 'Cancellation' : 'Restore'} : ${entry.add}`, data);
  syncLearning();
}
syncLearning();

const showLearning = () => screen('', 'Learning', 'What Dalila learned or rejected · can be cancelled', redraw => [
  table(['Date', 'Candidate addition', 'Origin', 'Check', 'Status', ''], LEARNED.map(e => [e.date, e.add, e.origin, e.check,
    tag(e.state, e.state === 'Published' ? 'done' : 'wait'),
    e.state === 'Published' ? action('Cancel', () => { setState(e, 'Cancelled'); redraw(); })
      : e.state === 'Cancelled' ? action('Restore', () => { setState(e, 'Published'); redraw(); }) : ''])),
  action('⟲ Versions', () => showHistory(learningStore, 'Learning versions', () => { syncLearning(); redraw(); })),
  note('Examples. The learning engine is not developed yet.')]);

// ---- 2. sources
const SOURCES = [
  ['AFI', 'https://www.afi.nat.tn', 'Cited only'], ['AFI interactive map', 'https://afi.e-industrie.gov.tn', 'Read'],
  ['APII', 'https://www.tunisieindustrie.nat.tn', 'Read'], ['TIA', 'https://www.tia.gov.tn', 'Read'],
  ['APIA', 'https://www.apia.com.tn', 'Failed'], ['SICAD', 'https://www.sicad.gov.tn', 'Read']]
  .map(([name, url, state]) => ({ name, url, state, last: state === 'Read' ? '23/11/2026' : state === 'Failed' ? '16/11/2026' : '—' }));

const showSources = () => screen('', 'Sources', 'Addresses Dalila is allowed to read', redraw => {
  const url = h('input', { type: 'url', placeholder: 'https://…', required: true, ariaLabel: 'New address' });
  const form = h('form', { className: 'addrow' }, url, h('button', { className: 'act', textContent: 'Add source' }));
  form.onsubmit = event => {
    event.preventDefault();
    let address;
    try { address = new URL(url.value); } catch (e) { return; }
    if (!['http:', 'https:'].includes(address.protocol) || SOURCES.some(s => s.url === address.href)) return;
    SOURCES.push({ name: address.hostname, url: address.href, state: 'Pending', last: '—' });
    redraw();
  };
  const pdf = h('input', { type: 'file', accept: 'application/pdf,.pdf', ariaLabel: 'Add a PDF document' });
  pdf.onchange = () => {
    const file = pdf.files[0];
    if (!file || !/\.pdf$/i.test(file.name)) return;
    SOURCES.push({ name: file.name, url: 'PDF document', state: 'Pending', last: '—' });
    redraw();
  };
  return [form, h('label', { className: 'addrow' }, 'Or add a PDF document: ', pdf), table(['Source', 'Address', 'Last read', 'Status', '', ''], SOURCES.map(s => [s.name, s.url, s.last,
    tag(s.state, s.state === 'Read' ? 'done' : s.state === 'Failed' ? 'wait' : ''),
    s.state === 'Cited only' ? '' : action('Retry', () => { s.state = 'Pending'; redraw(); }),
    action('Remove', () => { SOURCES.splice(SOURCES.indexOf(s), 1); redraw(); })])),
    note('Demonstration: statuses are examples and no address is actually read.')];
});

// ---- 3. investors' needs
const NEEDS = [
  ['Manufacturer', 'Find a lot near a port', 'Searching', 'Positive', 'Is gas available in the zone?'],
  ['Craftsman', 'Small lot on a limited budget', 'Discovery', 'Neutral', '—'],
  ['Foreign investor', 'Compare incentives', 'Comparing', 'Positive', 'Time to connect electricity?'],
  ['Developer', 'Follow their file', 'File submitted', 'Negative', 'Why is my file blocked?'],
  ['Manufacturer', 'Certificate for the bank', 'File submitted', 'Neutral', '—']];
let feeling = 'All';

const showNeeds = () => screen('', 'Investor needs', 'Analysed, anonymous conversations', redraw => {
  const shown = NEEDS.filter(n => feeling === 'All' || n[3] === feeling);
  return [h('div', { className: 'addrow' }, ...['All', 'Positive', 'Neutral', 'Negative'].map(name => {
    const button = action(`${name} (${name === 'All' ? NEEDS.length : NEEDS.filter(n => n[3] === name).length})`, () => { feeling = name; redraw(); });
    button.classList.toggle('chosen', feeling === name);
    return button;
  })), table(['Profile', 'Intent', 'Project stage', 'Sentiment', 'Unanswered question'],
    shown.map(([profile, intent, stage, mood, open]) => [profile, intent, stage, tag(mood, mood === 'Positive' ? 'done' : mood === 'Negative' ? 'wait' : ''), open]))];
});

// ---- 4. AFI services
function showSheet(service) {
  openWindow('medium', service.name, `Fee: ${service.fee} · text from the AFI knowledge base (original language)`, h('div', {},
    ...service.sheets.map(sheet => h('details', { open: service.sheets.length === 1 },
      h('summary', { textContent: sheet.title }), h('p', { className: 'sheet', dir: 'auto', textContent: sheet.text }))),
    h('p', {}, h('a', { href: 'https://www.afi.nat.tn/fr/nos-services/', target: '_blank', rel: 'noopener', textContent: 'Official AFI services page ↗' }))));
  [...document.querySelectorAll('dialog')].at(-1).querySelector('.demo-tag').remove();
}
const showServices = () => screen('medium', 'AFI services', '8 services · conditions, documents, fees and filing', () => [
  h('div', { className: 'cards' }, ...SERVICES.map((service, i) => indexed(h('button', { type: 'button', className: 'card-project', onclick: () => showSheet(service) },
    tag(service.fee), h('b', { textContent: service.name }), h('small', { textContent: service.need })), i)))], false);

// ---- 5. measures: targets come from the specification, results are entered only once really measured
const TARGETS = [
  ['Accuracy of figures, prices, availability', '100% on the test set'], ['Written answer', '35 s at most'],
  ['Speech to text', '4 s at most'], ['Speech recognition errors', 'To be reported per language'],
  ['Same zones and figures in all 8 languages', '100%'], ['Gain after learning', 'Rising, per language']];
const ENGINES = [['Gemini', 'Understanding and writing', 'Commercial'], ['Azure Speech', 'Voice', 'Commercial'],
  ['whisper-tn-ct2', 'Tunisian speech to text', 'Apache-2.0'], ['silma-tts-derja', 'Tunisian text to speech', 'Apache-2.0'],
  ['Leaflet', 'Map', 'BSD-2-Clause'], ['OpenStreetMap', 'Map background', 'ODbL (data)']];

const showMeasures = () => screen('medium', 'Metrics', 'Specification targets, licences and costs', () => [
  table(['Indicator', 'Target', 'Result'], TARGETS.map(([name, goal]) => [name, goal, tag('Not measured')])),
  h('h3', { textContent: 'Planned APIs and models' }),
  table(['Name', 'Role', 'Licence', 'Cost'], ENGINES.map(row => [...row, 'To be checked'])),
  note('No result is shown until it has been measured.')], false);

// ---- connect the sidebar
const navItem = label => [...document.querySelectorAll('aside .nav')].find(item => item.textContent.trim().startsWith(label));
function connect(item, open) {
  item.onclick = open;
  if (item.tagName !== 'BUTTON') {
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } };
  }
}
function addItem(label, path, after, open) {
  const symbol = after.querySelector('svg').cloneNode(true);
  symbol.querySelector('path').setAttribute('d', path);
  const item = h('button', { type: 'button', className: 'nav' }, symbol, h('span', { textContent: label }));
  after.after(item);
  items.push(item);
  connect(item, open);
  return item;
}
connect(navItem('Learning'), showLearning);
connect(navItem('Sources'), showSources);
connect(navItem('Investor needs'), showNeeds);
const servicesItem = addItem('AFI services', 'M4 7h16v13H4zM9 7V4h6v3M4 12h16', navItem('Sources'), showServices);
addItem('Metrics', 'M4 18a8 8 0 1116 0M12 18l4-6', servicesItem, showMeasures);
