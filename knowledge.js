// Connaissances (the real AFI answers) and Ontologie. Edits are a demonstration kept in this browser.
const knowledgeStore = versioned('dalila-knowledge-en-v1');
const ontologyStore = versioned('dalila-ontology-en-v1');

// ---------- knowledge base ----------
const entries = () => {
  const changes = knowledgeStore.data;
  const original = KNOWLEDGE.map(e => ({ ...e, ...changes[e.id] }));
  const added = Object.entries(changes).filter(([id]) => Number(id) >= 100000).map(([id, e]) => ({ id: Number(id), ...e }));
  return [...added.reverse(), ...original];
};

function change(id, fields, what) {
  const data = knowledgeStore.data;
  data[id] = { ...data[id], ...fields };
  knowledgeStore.commit(what, data);
}

function editEntry(entry, done) {
  const question = h('input', { value: entry?.q || '', required: true, maxLength: 500, ariaLabel: 'Question' });
  const answer = h('textarea', { className: 'draft', value: entry?.a || '', required: true, rows: 10, ariaLabel: 'Answer' });
  const source = h('input', { placeholder: 'Verifiable source (address or document)', required: !entry, ariaLabel: 'Source' });
  const form = h('form', { className: 'editor' }, h('label', {}, 'Question', question), h('label', {}, 'Answer', answer),
    entry ? '' : h('label', {}, 'Source (required for a new entry)', source), h('button', { className: 'act', textContent: 'Save' }));
  form.onsubmit = event => {
    event.preventDefault();
    const q = question.value.trim(), a = answer.value.trim();
    if (!q || !a) return;
    if (entry) change(entry.id, { q, a }, `Edit: ${q.slice(0, 60)}`);
    else change(Math.max(Date.now(), 100000), { q, a, lang: 'toutes', on: true, source: source.value.trim() }, `Addition: ${q.slice(0, 60)}`);
    form.closest('dialog').close();
    done();
  };
  openWindow('medium', entry ? 'Edit answer' : 'New knowledge entry', 'Saving creates a new version', form);
}

function showKnowledge() {
  let query = '';
  const search = h('input', { type: 'search', placeholder: 'Search the knowledge base…', ariaLabel: 'Search' });
  const info = h('p', { className: 'why' });
  const list = h('div', { className: 'rows' });
  function draw() {
    const all = entries();
    const found = all.filter(e => plain(e.q + ' ' + e.a).includes(plain(query)));
    info.textContent = `${found.length} of ${all.length} answers · ${all.filter(e => e.on).length} active · version ${knowledgeStore.number}`;
    list.replaceChildren(...found.map(e => h('details', { className: e.on ? '' : 'off' },
      h('summary', { dir: 'auto', textContent: (e.on ? '' : '[Disabled] ') + e.q }),
      h('p', { className: 'sheet', dir: 'auto', textContent: e.a }),
      e.source ? h('p', { className: 'why', textContent: 'Source: ' + e.source }) : '',
      h('div', { className: 'addrow' },
        h('button', { type: 'button', className: 'act', textContent: 'Edit', onclick: () => editEntry(e, draw) }),
        h('button', { type: 'button', className: 'act', textContent: e.on ? 'Disable' : 'Enable',
          onclick: () => { change(e.id, { on: !e.on }, `${e.on ? 'Disabled' : 'Enabled'}:${e.q.slice(0, 60)}`); draw(); } })))));
  }
  search.oninput = () => { query = search.value; draw(); };
  draw();
  openWindow('', 'Knowledge', 'AFI knowledge base · add, edit, disable (answers in their original language)', h('div', {},
    h('div', { className: 'addrow' }, search,
      h('button', { type: 'button', className: 'act', textContent: '+ Add', onclick: () => editEntry(null, draw) }),
      h('button', { type: 'button', className: 'act', textContent: '⟲ Versions', onclick: () => showHistory(knowledgeStore, 'Knowledge versions', draw) })),
    info, list));
  [...document.querySelectorAll('dialog')].at(-1).querySelector('.demo-tag').textContent = 'Edits: demonstration';
}

// ---------- ontology ----------
const LANGS = { fr: 'French', en: 'English', ar: 'Arabic', aeb: 'Tunisian', 'aeb-Latn': 'Tunisian (arabizi)', arq: 'Algerian', ayl: 'Libyan', de: 'German', tr: 'Turkish' };
const concept = (id, family, labels) => ({ id, family, labels: Object.entries(labels) });
const FAMILIES = { Lieu: 'Location', Lot: 'Lot', Secteur: 'Business sector', Commodite: 'Utilities and proximity', Demarche: 'Procedure',
  Incitation: 'Incentive', Organisme: 'Organisation', Projet: 'Project', ServiceAFI: 'AFI service' };
const CONCEPTS = [
  concept('Sfax', 'Lieu', { fr: 'Sfax', ar: 'صفاقس', 'aeb-Latn': 'sfa9es' }),
  concept('Terrain', 'Lot', { fr: 'terrain', en: 'plot', ar: 'أرض', 'aeb-Latn': '9at3a', de: 'Grundstück', tr: 'arsa' }),
  concept('Peche', 'Secteur', { fr: 'pêche', en: 'fishing', ar: 'الصيد البحري', de: 'Fischerei', tr: 'balıkçılık' }),
  concept('Agroalimentaire', 'Secteur', { fr: 'agroalimentaire', en: 'food industry', ar: 'الصناعات الغذائية' }),
  concept('Port', 'Commodite', { fr: 'port', en: 'harbour', ar: 'ميناء', de: 'Hafen', tr: 'liman' }),
  concept('Autoroute', 'Commodite', { fr: 'autoroute', en: 'motorway', ar: 'طريق سيارة' }),
  concept('Acquisition', 'Demarche', { fr: 'acquisition d’un lot', en: 'buying a plot', ar: 'اقتناء مقسم' }),
  concept('DeveloppementRegional', 'Incitation', { en: 'regional development grant', fr: 'subvention de développement régional', ar: 'منحة التنمية الجهوية' }),
  concept('AFI', 'Organisme', { fr: 'AFI', ar: 'الوكالة العقارية الصناعية' }),
  concept('APIA', 'Organisme', { en: 'APIA', fr: 'APIA' }),
  concept('APII', 'Organisme', { fr: 'APII' }),
  concept('ProjetIndustriel', 'Projet', { fr: 'projet', en: 'project', ar: 'مشروع', 'aeb-Latn': 'machrou3' }),
  concept('Hypotheque', 'ServiceAFI', { en: 'mortgage registration certificate', fr: 'attestation d’insertion d’hypothèque', ar: 'شهادة في إدراج رهن' }),
  concept('Mainlevee', 'ServiceAFI', { en: 'release certificate', fr: 'attestation de mainlevée', ar: 'شهادة رفع اليد' }),
];
const RELATIONS = [['Peche', 'orienteVers', 'APIA'], ['Peche', 'aBesoinDe', 'Port'], ['Agroalimentaire', 'orienteVers', 'APII'], ['Acquisition', 'estGerePar', 'AFI']];

const concepts = () => [...CONCEPTS, ...(ontologyStore.data._concepts || [])];
const switchedOff = () => new Set(ontologyStore.data._off || []);
const keyOf = (c, [lang, value]) => `${c.id}|${lang}|${value}`;
const allLabels = c => [...c.labels, ...(ontologyStore.data[c.id] || [])];
const labelsOf = c => { const off = switchedOff(); return allLabels(c).filter(label => !off.has(keyOf(c, label))); };
const activeConcepts = () => concepts().filter(c => !switchedOff().has(c.id));
const nameOf = id => { const c = concepts().find(x => x.id === id); return (c.labels.find(([lang]) => lang === 'en') || c.labels[0])[1]; };
function toggleOff(key, what) {
  const data = ontologyStore.data, off = new Set(data._off || []);
  const enable = off.delete(key);
  if (!enable) off.add(key);
  data._off = [...off];
  ontologyStore.commit(`${enable ? 'Enabled' : 'Disabled'}: ${what}`, data);
}

function turtle() {
  const text = value => '"' + value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' ') + '"';
  const lines = ['@prefix : <http://example.org/dalila#> .', '@prefix owl: <http://www.w3.org/2002/07/owl#> .',
    '@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .', '@prefix skos: <http://www.w3.org/2004/02/skos/core#> .', '',
    '<http://example.org/dalila> a owl:Ontology .', 'skos:altLabel a owl:AnnotationProperty .', ''];
  Object.entries(FAMILIES).forEach(([id, label]) => lines.push(`:${id} a owl:Class ; rdfs:label ${text(label)}@en .`));
  [...new Set(RELATIONS.map(r => r[1]))].forEach(property => lines.push(`:${property} a owl:ObjectProperty .`));
  activeConcepts().forEach(c => {
    const seen = new Set();                                    // one preferred label per language, others are synonyms
    const parts = labelsOf(c).map(([lang, value]) => {
      const property = seen.has(lang) ? 'skos:altLabel' : 'rdfs:label';
      seen.add(lang);
      return `${property} ${text(value)}@${lang}`;
    });
    const links = RELATIONS.filter(r => r[0] === c.id && !switchedOff().has(r[2])).map(r => `:${r[1]} :${r[2]}`);
    lines.push('', `:${c.id} a owl:NamedIndividual, :${c.family} ;\n    ${[...parts, ...links].join(' ;\n    ')} .`);
  });
  return lines.join('\n') + '\n';
}

function showOntology() {
  const box = h('div');
  const language = h('select', { ariaLabel: 'Synonym language' }, ...Object.entries(LANGS).map(([value, textContent]) => h('option', { value, textContent })));
  const target = h('select', { ariaLabel: 'Concept' });
  const word = h('input', { placeholder: 'New synonym', required: true, maxLength: 80, ariaLabel: 'New synonym' });
  const form = h('form', { className: 'addrow' }, target, language, word, h('button', { className: 'act', textContent: 'Add synonym' }));
  form.onsubmit = event => {
    event.preventDefault();
    const value = word.value.trim(), c = concepts().find(x => x.id === target.value);
    if (!value || allLabels(c).some(([lang, v]) => lang === language.value && v === value)) return;
    const data = ontologyStore.data;
    data[c.id] = [...(data[c.id] || []), [language.value, value]];
    ontologyStore.commit(`Synonym “${value}” → ${nameOf(c.id)}`, data);
    word.value = '';
    draw();
  };
  const family = h('select', { ariaLabel: 'Concept family' }, ...Object.entries(FAMILIES).map(([value, textContent]) => h('option', { value, textContent })));
  const title = h('input', { placeholder: 'New concept (English name)', required: true, maxLength: 60, ariaLabel: 'New concept' });
  const create = h('form', { className: 'addrow' }, family, title, h('button', { className: 'act', textContent: 'Add concept' }));
  create.onsubmit = event => {
    event.preventDefault();
    const value = title.value.trim();
    if (!value) return;
    const data = ontologyStore.data;
    data._concepts = [...(data._concepts || []), { id: 'C' + Date.now(), family: family.value, labels: [['en', value]] }];
    ontologyStore.commit(`New concept “${value}”`, data);
    title.value = '';
    draw();
  };
  // editing keeps the old label disabled, so the change can be undone
  function editLabel(c, label) {
    const next = (prompt(`New wording for “${label[1]}”`, label[1]) || '').trim().slice(0, 80);
    if (!next || next === label[1] || allLabels(c).some(([lang, v]) => lang === label[0] && v === next)) return;
    const data = ontologyStore.data;
    data[c.id] = [...(data[c.id] || []), [label[0], next]];
    data._off = [...new Set([...(data._off || []), keyOf(c, label)])];
    ontologyStore.commit(`Edited “${label[1]}” → “${next}”`, data);
    draw();
  }
  const act = (textContent, onclick) => h('button', { type: 'button', className: 'act', textContent, onclick });
  const download = () => {
    const url = URL.createObjectURL(new Blob([turtle()], { type: 'text/turtle;charset=utf-8' }));
    h('a', { href: url, download: 'dalila-ontologie.ttl' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const open = new Set();
  function draw() {
    const off = switchedOff();
    target.replaceChildren(...activeConcepts().map(c => h('option', { value: c.id, textContent: nameOf(c.id) })));
    box.replaceChildren(
      ...Object.entries(FAMILIES).map(([id, label]) => {
        const list = concepts().filter(c => c.family === id);
        const section = h('details', { open: open.has(id) },
          h('summary', { textContent: `${label} (${list.filter(c => !off.has(c.id)).length})` }),
          ...list.map(c => h('div', { className: off.has(c.id) ? 'concept off' : 'concept' },
            h('div', { className: 'addrow' }, h('b', { textContent: nameOf(c.id) }),
              act(off.has(c.id) ? 'Enable concept' : 'Disable concept', () => { toggleOff(c.id, nameOf(c.id)); draw(); })),
            ...allLabels(c).map(l => h('span', { className: 'chip' + (off.has(keyOf(c, l)) ? ' off' : ''), dir: 'auto', title: LANGS[l[0]] }, `${l[1]} · ${l[0]} `,
              h('button', { type: 'button', textContent: '✎', ariaLabel: `Edit ${l[1]}`, onclick: () => editLabel(c, l) }),
              h('button', { type: 'button', textContent: off.has(keyOf(c, l)) ? '↺' : '✕', ariaLabel: `${off.has(keyOf(c, l)) ? 'Enable' : 'Disable'} ${l[1]}`,
                onclick: () => { toggleOff(keyOf(c, l), l[1]); draw(); } }))))));
        section.ontoggle = () => section.open ? open.add(id) : open.delete(id);
        return section;
      }),
      h('h3', { textContent: 'Relations' }),
      ...RELATIONS.map(([from, link, to]) => h('p', { className: 'relation' }, h('span', { className: 'chip', textContent: nameOf(from) }),
        ` — ${link} → `, h('span', { className: 'chip', textContent: nameOf(to) }))),
      h('details', {}, h('summary', { textContent: 'Turtle preview' }), h('pre', { className: 'sheet', textContent: turtle() })));
  }
  draw();
  openWindow('', 'Ontology', '9 concept families · synonyms and relations', h('div', {}, create, form,
    h('div', { className: 'addrow' },
      h('button', { type: 'button', className: 'act', textContent: '⬇ Export as Turtle', onclick: download }),
      h('button', { type: 'button', className: 'act', textContent: '⟲ Versions', onclick: () => showHistory(ontologyStore, 'Ontology versions', draw) })),
    box, h('p', { className: 'why', textContent: 'Demonstration ontology: labels to be checked by speakers; no OWL reasoner has verified its consistency.' })));
  [...document.querySelectorAll('dialog')].at(-1).querySelector('.demo-tag').textContent = 'Demonstration ontology';
}

connect(navItem('Knowledge'), showKnowledge);
addItem('Ontology', 'M12 3v6M12 9a3 3 0 100 6 3 3 0 000-6zM9.5 13.5L5 19M14.5 13.5L19 19', navItem('Knowledge'), showOntology);
