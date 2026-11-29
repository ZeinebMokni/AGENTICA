// Visitor space, without account (specification, section V): ask (text or voice), listen, search a zone or lot,
// prepare a project study, look up AFI service procedures, give an opinion. Front end only.
// Nothing about the visitor's conversation is kept: memory belongs to the signed-in promoter.

function h(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child !== null && child !== '' && child !== false));
  return node;
}
const $ = id => document.getElementById(id);
const button = (textContent, onclick, className = 'ghost') => h('button', { type: 'button', textContent, onclick, className });
const card = (title, ...content) => h('section', { className: 'card' }, h('h2', { textContent: title }), ...content);
const note = textContent => h('p', { className: 'sub', textContent });
const AFI_CONTACT = '+216 71 124 260 · www.afi.nat.tn';

const TEXTS = {
  fr: { title: 'Dalila, sans compte', subtitle: 'Espace visiteur', account: 'Créer un compte', tabs: ['Poser une question', 'Chercher un lot', 'Étude de projet', 'Services de l’AFI'],
    locked: '🔒 Avec un compte promoteur : suivre vos demandes, reprendre votre projet et préparer une demande d’acquisition.',
    hello: 'Bonjour, je suis Dalila. Posez votre question à l’écrit ou à la voix.', write: 'Votre question (500 caractères au plus)', send: 'Envoyer',
    mic: '🎤 Parler', stop: '⏹ Arrêter', soundOn: '🔊 Lecture activée', soundOff: '🔇 Lecture coupée', listen: '▶ Écouter', heard: 'Texte reconnu : ',
    consentTitle: 'Utiliser le micro ?', consent: 'La reconnaissance vocale du navigateur peut envoyer votre voix à son fournisseur. L’audio n’est pas conservé par ce site. Ne dites rien de personnel.', agree: 'J’accepte', cancel: 'Annuler',
    noVoice: 'Ce navigateur ne reconnaît pas la voix. Utilisez Chrome ou Edge, ou écrivez.', micError: 'Micro indisponible. Vous pouvez écrire.',
    source: 'Source : base de connaissances de l’AFI', unknown: 'Je n’ai pas cette information. Contactez l’AFI : ', which: 'Quel service cherchez-vous ?', open: 'Ouvrir', quick: ['Chercher un lot', 'Un service de l’AFI', 'Préparer mon étude'],
    useful: '👍 Utile', useless: '👎 Pas utile', comment: 'Commentaire (facultatif)', thanks: 'Merci pour votre avis.', original: '',
    region: 'Gouvernorat', any: 'Indifférent', area: 'Superficie souhaitée (m²)', budget: 'Budget terrain en DT (facultatif)', nearPort: 'Près d’un port', search: 'Rechercher',
    none: 'Aucun lot ne correspond. Contactez l’AFI : ', other: 'Hors du gouvernorat demandé', lot: 'lot', perm: 'DT/m²', total: 'total', toConfirm: 'prix à confirmer', port: 'Port', dev: 'Zone de développement régional', map: 'Voir la carte des zones',
    warning: 'Disponibilité et prix à confirmer avec l’AFI. Ceci ne vaut pas réservation.',
    studyTitle: 'Étude de projet', question: 'Question', next: 'Suivant', back: 'Précédent', done: 'Mon étude', pdf: '⬇ Enregistrer en PDF', restart: 'Recommencer',
    studyNote: 'Questions proposées par notre équipe, à valider par l’AFI. Vos réponses ne sont pas enregistrées.', lots: 'Lots qui pourraient convenir', nextSteps: 'Prochaines démarches : déclarer le projet auprès de l’APII, puis déposer la demande à l’AFI.',
    services: ['Acquisition d’un lot', 'Vente aux enchères', 'Attestation de situation foncière', 'Attestation d’insertion d’hypothèque', 'Attestation de mainlevée', 'Acte de précision ou contrat final', 'Autorisation de vente (leasing)', 'Copie conforme'],
    fee: 'Frais', varies: 'selon le cas', official: 'Page officielle des services ↗', sheetNote: 'Conditions, pièces, frais et lieu de dépôt, tels que dans la base de l’AFI.', close: 'Fermer' },
  en: { title: 'Dalila, no account needed', subtitle: 'Visitor space', account: 'Create an account', tabs: ['Ask a question', 'Find a lot', 'Project study', 'AFI services'],
    locked: '🔒 With a promoter account: follow your requests, resume your project and prepare an acquisition request.',
    hello: 'Hello, I am Dalila. Ask your question in writing or by voice.', write: 'Your question (500 characters at most)', send: 'Send',
    mic: '🎤 Speak', stop: '⏹ Stop', soundOn: '🔊 Read aloud on', soundOff: '🔇 Read aloud off', listen: '▶ Listen', heard: 'Recognised text: ',
    consentTitle: 'Use the microphone?', consent: 'The browser’s speech recognition may send your voice to its provider. This site does not keep the audio. Say nothing personal.', agree: 'I agree', cancel: 'Cancel',
    noVoice: 'This browser cannot recognise speech. Use Chrome or Edge, or type.', micError: 'Microphone unavailable. You can type.',
    source: 'Source: AFI knowledge base', unknown: 'I do not have this information. Contact AFI: ', which: 'Which service do you need?', open: 'Open', quick: ['Find a lot', 'An AFI service', 'Prepare my study'],
    useful: '👍 Useful', useless: '👎 Not useful', comment: 'Comment (optional)', thanks: 'Thank you for your opinion.', original: 'This answer is in its original language.',
    region: 'Governorate', any: 'Any', area: 'Area needed (m²)', budget: 'Land budget in DT (optional)', nearPort: 'Near a port', search: 'Search',
    none: 'No lot matches. Contact AFI: ', other: 'Outside the requested governorate', lot: 'lot', perm: 'DT/m²', total: 'total', toConfirm: 'price to be confirmed', port: 'Port', dev: 'Regional development zone', map: 'View the zones map',
    warning: 'Availability and price must be confirmed with AFI. This is not a reservation.',
    studyTitle: 'Project study', question: 'Question', next: 'Next', back: 'Back', done: 'My study', pdf: '⬇ Save as PDF', restart: 'Start again',
    studyNote: 'Questions suggested by our team, to be validated by AFI. Your answers are not saved.', lots: 'Lots that may suit you', nextSteps: 'Next steps: declare the project with APII, then file the application with AFI.',
    services: ['Buying a lot', 'Auction sale', 'Land status certificate', 'Mortgage registration certificate', 'Release certificate', 'Final deed', 'Sale authorisation (leasing)', 'Certified copy'],
    fee: 'Fee', varies: 'depends on the case', official: 'Official services page ↗', sheetNote: 'Conditions, documents, fees and filing office, as written in AFI’s knowledge base (in French).', close: 'Close' },
  ar: { title: 'دليلة، دون حساب', subtitle: 'فضاء الزائر', account: 'إنشاء حساب', tabs: ['اطرح سؤالا', 'ابحث عن مقسم', 'دراسة المشروع', 'خدمات الوكالة'],
    locked: '🔒 بحساب باعث: متابعة مطالبك، استئناف مشروعك وإعداد مطلب اقتناء.',
    hello: 'مرحبا، أنا دليلة. اطرح سؤالك كتابة أو صوتا.', write: 'سؤالك (500 حرف على الأكثر)', send: 'إرسال',
    mic: '🎤 تكلم', stop: '⏹ إيقاف', soundOn: '🔊 القراءة مفعلة', soundOff: '🔇 القراءة متوقفة', listen: '▶ استمع', heard: 'النص المتعرف عليه: ',
    consentTitle: 'استعمال المصدح؟', consent: 'قد يرسل المتصفح صوتك إلى مزود التعرف على الكلام. هذا الموقع لا يحتفظ بالتسجيل. لا تذكر معطيات شخصية.', agree: 'أوافق', cancel: 'إلغاء',
    noVoice: 'هذا المتصفح لا يتعرف على الكلام. استعمل Chrome أو Edge أو اكتب.', micError: 'المصدح غير متوفر. يمكنك الكتابة.',
    source: 'المصدر: قاعدة معارف الوكالة', unknown: 'ليست لدي هذه المعلومة. اتصل بالوكالة: ', which: 'ما هي الخدمة التي تبحث عنها؟', open: 'فتح', quick: ['البحث عن مقسم', 'خدمة من خدمات الوكالة', 'إعداد دراستي'],
    useful: '👍 مفيد', useless: '👎 غير مفيد', comment: 'تعليق (اختياري)', thanks: 'شكرا على رأيك.', original: 'هذا الجواب بلغته الأصلية.',
    region: 'الولاية', any: 'غير محدد', area: 'المساحة المطلوبة (م²)', budget: 'ميزانية الأرض بالدينار (اختياري)', nearPort: 'قرب ميناء', search: 'بحث',
    none: 'لا يوجد مقسم مطابق. اتصل بالوكالة: ', other: 'خارج الولاية المطلوبة', lot: 'مقسم', perm: 'د/م²', total: 'المجموع', toConfirm: 'السعر يحتاج تأكيدا', port: 'الميناء', dev: 'منطقة تنمية جهوية', map: 'خريطة المناطق',
    warning: 'التوفر والسعر يجب تأكيدهما لدى الوكالة. هذا لا يعتبر حجزا.',
    studyTitle: 'دراسة المشروع', question: 'السؤال', next: 'التالي', back: 'السابق', done: 'دراستي', pdf: '⬇ حفظ PDF', restart: 'من جديد',
    studyNote: 'أسئلة مقترحة من فريقنا، تحتاج مصادقة الوكالة. لا يتم حفظ أجوبتك.', lots: 'مقاسم قد تناسبك', nextSteps: 'الخطوات القادمة: التصريح بالمشروع لدى وكالة النهوض بالصناعة ثم إيداع المطلب لدى الوكالة العقارية الصناعية.',
    services: ['اقتناء مقسم', 'البيع بالمزاد', 'شهادة في الوضعية العقارية', 'شهادة في إدراج رهن', 'شهادة رفع اليد', 'عقد تدقيق أو عقد نهائي', 'رخصة بيع (إيجار مالي)', 'نسخة مطابقة للأصل'],
    fee: 'المعلوم', varies: 'حسب الحالة', official: 'صفحة الخدمات الرسمية ↗', sheetNote: 'الشروط والوثائق والمعاليم ومكان الإيداع كما وردت في قاعدة الوكالة (بالفرنسية).', close: 'إغلاق' },
};
const QUESTIONS = {
  fr: ['Quelle est l’activité de votre projet ?', 'Dans quel gouvernorat ?', 'Quelle superficie de terrain, en m² ?', 'Combien d’emplois prévoyez-vous ?', 'Quel investissement total, en DT ?', 'Quels fonds propres, en DT ?', 'Visez-vous le marché local ou l’exportation ?', 'De quels réseaux avez-vous besoin (électricité, eau, gaz, fibre) ?', 'Votre activité produit-elle des rejets ou des nuisances ?', 'Quand souhaitez-vous démarrer ?'],
  en: ['What is your project’s activity?', 'In which governorate?', 'How much land, in m²?', 'How many jobs do you plan?', 'What total investment, in DT?', 'How much own funds, in DT?', 'Local market or export?', 'Which utilities do you need (power, water, gas, fibre)?', 'Does your activity create discharges or nuisance?', 'When would you like to start?'],
  ar: ['ما هو نشاط مشروعك؟', 'في أي ولاية؟', 'ما هي مساحة الأرض بالمتر المربع؟', 'كم موطن شغل تتوقع؟', 'ما هي كلفة الاستثمار بالدينار؟', 'ما هي الأموال الذاتية بالدينار؟', 'السوق المحلية أم التصدير؟', 'ما هي الشبكات التي تحتاجها (كهرباء، ماء، غاز، ألياف)؟', 'هل ينتج نشاطك إفرازات أو إزعاجا؟', 'متى ترغب في الانطلاق؟'],
};
const NUMERIC = [2, 3, 4, 5];

Object.assign(TEXTS, MORE_TEXTS);
Object.assign(QUESTIONS, MORE_QUESTIONS);
const params = new URLSearchParams(location.search);
const EMBED = params.get('embed');              // 'chat' on the map; 'find' or 'study' inside the promoter space
if (EMBED) document.body.classList.add('embed', 'embed-' + EMBED);
let lang = 'fr';
try { const kept = localStorage.getItem('dalila-chat-lang') || localStorage.getItem('dalila-lang'); if (TEXTS[kept]) lang = kept; } catch (e) {}
const t = key => TEXTS[lang][key];
const number = n => Number(n).toLocaleString('fr-FR');
const g = key => GUIDE[lang][key];
const mapLink = name => 'carte.html?zone=' + encodeURIComponent(name);
const showZone = name => {
  if (EMBED && parent.focusZone) return parent.focusZone(name);     // already on the map: fly there
  (EMBED ? parent : window).location.assign(mapLink(name));
};
const dirOf = text => /[؀-ۿ]/.test(text) ? 'rtl' : 'ltr';
const regions = [...new Set(ZONES.map(z => z.region))].filter(r => r !== '?').sort((a, b) => a.localeCompare(b));
let tab = EMBED === 'study' ? 1 : Math.min(2, Math.max(0, Number(params.get('tab')) || 0)), answers = Array(10).fill(''), step = 0, finder = { region: '', area: '', budget: '', port: false }, results = null;

function dialog(title, ...content) {
  const box = h('dialog', { dir: isRtl(lang) ? 'rtl' : 'ltr' });
  box.append(h('h2', { textContent: title }), ...content, button(t('close'), () => box.close()));
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
  return box;
}
function go(next) {
  if (EMBED === 'chat') return parent.location.assign('visitor.html?tab=' + next);
  tab = next; draw(); scrollTo({ top: 0 });
}

// ---------- opinion on an answer (utile / pas utile + optional comment) ----------
const scrub = text => text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\+?\d[\d\s.-]{6,}\d/g, '[number]');   // no personal data kept
function opinion(question) {
  const box = h('div', { className: 'opinion' });
  const record = useful => {
    const input = h('input', { maxLength: 300, placeholder: t('comment') });
    const form = h('form', {}, input, h('button', { className: 'ghost', textContent: t('send') }));
    const keep = comment => {
      dbOpinion(question, useful, comment, lang);
      try {
        const list = JSON.parse(localStorage.getItem('dalila-feedback')) || [];
        list.push({ question: scrub(question), useful, comment: scrub(comment), date: new Date().toISOString().slice(0, 10) });
        localStorage.setItem('dalila-feedback', JSON.stringify(list.slice(-100)));
      } catch (e) {}
    };
    keep('');
    form.onsubmit = event => { event.preventDefault(); if (input.value.trim()) keep(input.value.trim()); box.replaceChildren(note(t('thanks'))); };
    box.replaceChildren(note(t('thanks')), form);
  };
  box.append(button(t('useful'), () => record(true)), button(t('useless'), () => record(false)));
  return box;
}

// ---------- 1. questions ----------
const plain = text => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[أإآ]/g, 'ا');
const STOP = new Set('les des une pour avec dans que quel quelle quels comment est sont the and for what how with from are can you your من في على ما هي هو كيف عن الى'.split(' '));
const words = text => plain(text).split(/[^a-z0-9؀-ۿ]+/).filter(w => w.length > 2 && !STOP.has(w));
function search(question) {
  const asked = words(question);
  if (!asked.length) return null;
  let best = null, score = 0;
  KNOWLEDGE.filter(e => e.on).forEach(entry => {
    const title = new Set(words(entry.q)), body = new Set(words(entry.a));
    const found = asked.reduce((sum, w) => sum + (title.has(w) ? 3 : body.has(w) ? 1 : 0), 0) / asked.length;
    if (found > score) { best = entry; score = found; }
  });
  return score >= 1.5 ? best : null;                  // otherwise say that the information is missing
}
function answer(question) {
  const q = plain(question);
  const zone = ZONES.find(z => z.name.length > 3 && q.includes(plain(z.name)));
  if (zone) return { text: `${zone.name} · ${zone.region}`, choices: [[g('onMap'), () => showZone(zone.name)]] };
  if (/\b(lot|terrain|plot|land|parcelle|grundstuck|arsa|ardh)\b|ارض|مقسم|قطعة|9at3a/.test(q) && !/document|piece|condition|etape|procedure|frais|وثائق/.test(q)) {
    return { text: t('tabs')[1], choices: [[t('open'), () => go(0)]] };
  }
  if (/service|attestation|mainlevee|hypotheque|copie|banque|bank|banka|dienst|hizmet|belge|bescheinigung|wra9|شهادة|البنك|بنك/.test(q)) {
    const order = t('services').map((name, i) => [name, () => showService(i)]);
    if (/banque|bank|banka|بنك/.test(q)) order.unshift(...order.splice(3, 1));     // a loan: mortgage certificate first
    return { text: t('which'), choices: order };
  }
  if (/etude|study|studie|etud|دراسة/.test(q)) return { text: t('tabs')[2], choices: [[t('open'), () => go(1)]] };
  const entry = search(question);
  if (entry) return { text: entry.a, source: t('source'), original: !(lang === 'fr' && dirOf(entry.a) === 'ltr') && !(lang === 'ar' && dirOf(entry.a) === 'rtl') };
  keepUnanswered(question, lang);
  return { text: t('unknown') + AFI_CONTACT };
}
// ---------- 2. find a lot ----------
function findLots({ region, area, budget, port }) {
  const best = new Map();
  LOTS_FREE.forEach(([z, lot, surface]) => {
    if (surface < area * .9 || surface > area * 1.5) return;
    const zone = ZONES[z], total = zone.price ? zone.price * surface : null;
    if (budget && total && total > budget) return;
    const gap = Math.abs(surface - area);
    if (!best.has(z) || gap < best.get(z).gap) best.set(z, { zone, lot, surface, total, gap });
  });
  const far = r => port ? (r.zone.portKm ?? 999) : 0;
  return [...best.values()].sort((a, b) => (region && (a.zone.region !== region) - (b.zone.region !== region)) || (!a.total) - (!b.total) || far(a) - far(b) || a.gap - b.gap).slice(0, 6);
}
const lotCard = (r, region) => h('div', { className: 'offer' }, h('b', { textContent: `${r.zone.name} · ${t('lot')} ${r.lot}`, dir: 'auto' }),
  h('span', { textContent: `${r.zone.region} · ${number(r.surface)} m²` }),
  h('span', { textContent: r.total ? `${r.zone.price} ${t('perm')} · ${t('total')} ${number(r.total)} DT` : t('toConfirm') }),
  r.zone.portKm != null ? h('small', { textContent: `${t('port')} ${r.zone.port} : ${r.zone.portKm} km` }) : null,
  r.zone.dev ? h('small', { className: 'tag', textContent: t('dev') }) : null,
  region && r.zone.region !== region ? h('small', { className: 'warn', textContent: t('other') }) : null,
  h('a', { href: mapLink(r.zone.name), target: EMBED ? '_top' : '_self', textContent: '📍 ' + g('onMap') }));
function lots() {
  const region = h('select', {}, h('option', { value: '', textContent: t('any') }), ...regions.map(r => h('option', { value: r, textContent: r })));
  region.value = finder.region;
  const area = h('input', { type: 'number', min: 1, required: true, value: finder.area });
  const budget = h('input', { type: 'number', min: 1, value: finder.budget || '' });
  const port = h('input', { type: 'checkbox', checked: finder.port });
  const form = h('form', { className: 'fields' }, h('label', {}, t('region'), region), h('label', {}, t('area'), area), h('label', {}, t('budget'), budget),
    h('label', { className: 'inline' }, port, t('nearPort')), h('button', { className: 'solid', textContent: t('search') }));
  form.onsubmit = event => {
    event.preventDefault();
    finder = { region: region.value, area: Number(area.value), budget: Number(budget.value), port: port.checked };
    results = findLots(finder);
    draw();
  };
  return card(t('tabs')[1], form,
    results ? (results.length ? h('div', { className: 'grid' }, ...results.map(r => lotCard(r, finder.region))) : h('p', { textContent: t('none') + AFI_CONTACT })) : null,
    results?.length ? h('p', { className: 'warn', textContent: t('warning') }) : null,
    results ? opinion('lot search') : null,
    h('p', {}, h('a', { href: 'carte.html', target: EMBED ? '_top' : '_self', textContent: t('map') + ' →' })));
}

// ---------- 3. project study: ten questions, then a printable sheet ----------
function study() {
  const questions = QUESTIONS[lang];
  if (step < 10) {
    const input = step === 1
      ? h('select', {}, h('option', { value: '', textContent: t('any') }), ...regions.map(r => h('option', { value: r, textContent: r })))
      : h('input', { type: NUMERIC.includes(step) ? 'number' : 'text', min: 0, maxLength: 200, required: step === 0 || step === 2 });
    input.value = answers[step];
    input.setAttribute('aria-label', questions[step]);
    const form = h('form', { className: 'fields' }, h('label', {}, questions[step], input),
      h('div', { className: 'row' }, step ? button(t('back'), () => { answers[step] = input.value; step -= 1; draw(); }) : null, h('button', { className: 'solid', textContent: t('next') })));
    form.onsubmit = event => { event.preventDefault(); answers[step] = input.value.trim(); step += 1; draw(); };
    const meter = h('div', { className: 'meter' }, h('i'));
    meter.firstChild.style.width = step * 10 + '%';
    return card(`${t('studyTitle')} · ${t('question')} ${step + 1}/10`, meter, form, note(t('studyNote')));
  }
  const found = findLots({ region: answers[1], area: Number(answers[2]) || 0, budget: 0, port: false }).slice(0, 3);
  return card(t('done'), h('div', { className: 'sheet', dir: isRtl(lang) ? 'rtl' : 'ltr' },
    h('h3', { textContent: `${t('studyTitle')} · AFI · ${new Date().toLocaleDateString('fr-FR')}` }),
    ...questions.map((q, i) => h('p', {}, h('b', { textContent: q + ' ' }), h('span', { textContent: answers[i] || '—', dir: 'auto' }))),
    h('h3', { textContent: t('lots') }), ...(found.length ? found.map(r => h('p', { textContent: `${r.zone.name} (${r.zone.region}), ${t('lot')} ${r.lot}, ${number(r.surface)} m², ${r.total ? number(r.total) + ' DT' : t('toConfirm')}` })) : [h('p', { textContent: t('none') + AFI_CONTACT })]),
    h('h3', { textContent: g('orgs') }),
    ...[['AFI', AFI_CONTACT], ['APII', 'www.tunisieindustrie.nat.tn'], ['TIA', 'www.tia.gov.tn'],
      ...(/agri|aliment|food|olive|huile|peche|fish|sardin|فلاح|صيد|زيت|سردين|غذا|lebensmittel|fisch|gida|balik/.test(plain(answers[0])) ? [['APIA', 'www.apia.com.tn']] : [])]
      .map(([name, where]) => h('p', {}, h('b', { textContent: name + ' ' }), h('span', { textContent: where, dir: 'ltr' }))),
    h('h3', { textContent: g('steps') }), h('p', { textContent: t('nextSteps') }),
    h('h3', { textContent: g('incentives') }), h('p', { textContent: g('incentive') }),
    h('p', { textContent: t('warning') })),
    h('div', { className: 'row' }, button(t('pdf'), () => window.print(), 'solid'), button(t('restart'), () => { answers = Array(10).fill(''); step = 0; draw(); })),
    opinion('project study'));
}

// ---------- 4. AFI services ----------
function showService(index) {
  const service = SERVICES[index];
  const fee = /\d+ DT/.test(service.fee) ? service.fee.replace(' per copy', lang === 'fr' ? ' par copie' : lang === 'ar' ? ' للنسخة' : ' per copy') : t('varies');
  dialog(t('services')[index], h('p', { className: 'tag', textContent: `${t('fee')} : ${fee}` }), note(t('sheetNote')),
    ...service.sheets.map(sheet => h('details', { open: service.sheets.length === 1 }, h('summary', { textContent: sheet.title }), h('p', { className: 'official', textContent: sheet.text, dir: 'ltr' }))),
    h('p', {}, h('a', { href: 'https://www.afi.nat.tn/fr/nos-services/', target: '_blank', rel: 'noopener', textContent: t('official') })),
    opinion('service: ' + service.name));
}
const services = () => card(t('tabs')[3], h('div', { className: 'grid' }, ...t('services').map((name, i) => button(name, () => showService(i), 'service'))));

// ---------- page ----------
function draw() {
  document.documentElement.lang = lang;
  $('title').textContent = t('title');
  $('subtitle').textContent = t('subtitle');
  $('account').textContent = t('account');
  $('locked').textContent = t('locked');
  ['tabs', 'view', 'locked'].forEach(id => $(id).dir = isRtl(lang) ? 'rtl' : 'ltr');
  $('tabs').replaceChildren(...t('tabs').slice(1).map((label, i) => {
    const entry = button(label, () => go(i), 'tab');
    if (i === tab) entry.setAttribute('aria-current', 'page');
    return entry;
  }));
  $('view').replaceChildren([lots, study, services][tab]());
  $('tabs').append(h('a', { className: 'tab side-only', href: 'carte.html', textContent: '🗺️ ' + t('map') }));
  $('lang').value = lang;
}
$('lang').append(...Object.entries(LANG_NAMES).map(([value, textContent]) => h('option', { value, textContent })));
$('lang').onchange = () => {
  lang = $('lang').value;
  try { localStorage.setItem('dalila-chat-lang', lang); if (['fr', 'en', 'ar'].includes(lang)) localStorage.setItem('dalila-lang', lang); } catch (e) {}
  draw();
  document.dispatchEvent(new Event('visitor-language'));
};
draw();
