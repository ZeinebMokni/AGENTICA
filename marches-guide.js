// marches-guide.js — the dashboard guide: waves, has the crane deliver each card, warns about late items,
// and shows "why" behind a date. A SCRIPT based on the figures on screen: no AI and no voice.
(() => {
  const T = {
    fr: { hello: 'Bonjour ! Regardez : le chantier vous apporte le tableau de bord.', cons: n => `Vous suivez ${n} consultations.`, due: (late, soon) => `Échéances : ${late} dépassée(s) et ${soon} proche(s).`,
      money: (a, b) => `${a} DT estimés, dont ${b} DT de marchés signés HT.`, progress: 'Voici où en sont vos procédures.', urgentCard: 'Et voici les points les plus urgents.',
      alert: (ref, label, when) => `Attention : ${ref}, ${label.toLowerCase()}, ${when}. Cliquez sur « Pourquoi ? » pour vérifier.`, calm: 'Aucune échéance dépassée. Tout est dans les délais.', rest: 'Les marchés en cours et le plan annuel sont en bas. Bon travail !',
      skip: 'Passer', replay: '↻ Rejouer', hide: 'Masquer le guide', show: '👋 Guide', why: 'Pourquoi ?', title: 'Pourquoi cette échéance ?', start: 'Point de départ', add: 'Délai', result: 'Échéance', source: 'Origine', working: 'jours ouvrables', days: 'jours calendaires', close: 'Fermer', note: 'Calcul fait par des règles, sans IA. À vérifier par le responsable.' },
    ar: { hello: 'مرحبا! انظر: الحضيرة تأتيك بلوحة القيادة.', cons: n => `تتابع ${n} استشارات.`, due: (late, soon) => `الآجال: ${late} متجاوزة و${soon} قريبة.`,
      money: (a, b) => `${a} د تقديرية، منها ${b} د صفقات ممضاة.`, progress: 'هذه وضعية الإجراءات.', urgentCard: 'وهذه أكثر النقاط استعجالا.',
      alert: (ref, label, when) => `انتباه: ${ref}، ${label}، ${when}. اضغط «لماذا؟» للتثبت.`, calm: 'لا توجد آجال متجاوزة.', rest: 'الصفقات الجارية والمخطط السنوي في الأسفل. عمل موفق!',
      skip: 'تجاوز', replay: '↻ أعد', hide: 'إخفاء الدليل', show: '👋 الدليل', why: 'لماذا؟', title: 'لماذا هذا الأجل؟', start: 'نقطة البداية', add: 'المدة', result: 'الأجل', source: 'المصدر', working: 'يوم عمل', days: 'يوما', close: 'إغلاق', note: 'احتساب بقواعد دون ذكاء اصطناعي، للتثبت من المسؤول.' },
  };
  const lang = () => document.documentElement.lang === 'ar' ? 'ar' : 'fr';
  const t = () => T[lang()];
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(Boolean));
    return node;
  };
  const board = document.getElementById('dashboard');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const read = (store, key) => { try { return window[store].getItem(key); } catch (e) { return null; } };
  const write = (store, key, value) => { try { window[store].setItem(key, value); } catch (e) {} };

  const arm = h('img', { className: 'g-arm', src: 'guide_arm.png', alt: '' });
  const face = h('div', { className: 'g-face' });
  face.innerHTML = `<svg viewBox="0 0 640 868" aria-hidden="true"><g transform="rotate(5 272.5 126.5)"><g class="g-mouth">
    <ellipse cx="272.5" cy="127" rx="15" ry="7" fill="#4a1712"/><path d="M260 123.5Q272.5 120 285 123.5Q272.5 126.5 260 123.5Z" fill="#fff"/><ellipse cx="272.5" cy="131" rx="8" ry="2.6" fill="#c9605a"/></g></g></svg>`;
  const figure = h('div', { className: 'g-figure' }, h('img', { src: 'guide_body.png', alt: '' }), arm, face);
  const bubble = h('div', { className: 'g-say', role: 'status' });
  const skip = h('button', { type: 'button' }), hide = h('button', { type: 'button' });
  const guide = h('div', { className: 'g-guide', hidden: true }, bubble, figure, h('div', { className: 'g-buttons' }, skip, hide));
  const recall = h('button', { type: 'button', className: 'g-recall', hidden: true });
  const lamp = h('div', { className: 'g-flash', hidden: true });
  document.body.append(guide, recall, lamp);

  let played = false;
  let run = 0, playing = false, hidden = false, timers = [];
  const wait = ms => new Promise(done => timers.push(setTimeout(done, ms)));
  let mouthTimer = null;
  function talk(text, who = figure) {
    clearInterval(mouthTimer);
    if (still.matches) return;
    let left = Math.min(55, 8 + Math.round(text.length / 3));          // about as long as it takes to read aloud
    mouthTimer = setInterval(() => {
      const open = --left <= 0 ? 0 : Math.random() < .2 ? .12 : .35 + Math.random() * .65;
      who.style.setProperty('--open', open.toFixed(2));
      who.classList.toggle('g-talking', left > 0);
      if (left <= 0) clearInterval(mouthTimer);
    }, 110);
  }
  const say = text => { bubble.textContent = text; bubble.classList.remove('pop'); bubble.offsetWidth; bubble.classList.add('pop'); talk(text); };
  const pose = name => figure.dataset.pose = name;
  // raise or lower the arm towards the element being explained
  function pointAt(node) {
    const target = node.getBoundingClientRect(), box = figure.getBoundingClientRect();
    const y = target.top + target.height / 2 - (box.top + box.height * .36);
    const x = Math.max(120, target.left - (box.left + box.width * .66));
    pose('point');
    figure.style.setProperty('--aim', Math.max(-42, Math.min(24, Math.atan2(y, x) * 57.3 + 12)).toFixed(1) + 'deg');
  }
  const parts = () => [...board.querySelectorAll('.group'), ...board.querySelectorAll('.panel')];

  function finish() {
    run += 1;
    chat.hidden = true;
    clearInterval(mouthTimer);
    figure.classList.remove('g-talking');
    timers.forEach(clearTimeout);
    timers = [];
    playing = false;
    parts().forEach(n => n.classList.remove('g-wait', 'g-deliver', 'g-focus'));
    document.body.classList.remove('g-urgent');
    lamp.hidden = true;
    pose('rest');
    skip.textContent = t().replay;
  }

  async function play() {
    finish();
    const mine = ++run;
    const stop = () => mine !== run;
    const nodes = parts();
    if (nodes.length < 5) return;
    const figures = [...board.querySelectorAll('.group')].map(g => [...g.querySelectorAll('.figure-button b')].map(b => b.textContent));
    playing = true;
    skip.textContent = t().skip;
    if (still.matches) { playing = false; skip.textContent = t().replay; return openChat(); }
    const delivered = [...nodes.slice(0, 5)];
    delivered.forEach(n => n.classList.add('g-wait'));
    nodes.slice(5).forEach(n => n.classList.add('g-wait'));
    scrollTo({ top: 0 });
    pose('wave');
    say(t().hello);
    await wait(2600);
    // the figures are read from the screen once their count-up is over
    const values = i => [...delivered[i].querySelectorAll('.figure-button b')].map(b => b.textContent);
    const lines = [() => t().cons(values(0)[0] ?? figures[0][0]), () => t().due(...values(1)), () => t().money(...values(2)), () => t().progress, () => t().urgentCard];
    for (let i = 0; i < delivered.length; i++) {
      if (stop()) return;
      const node = delivered[i];
      pointAt(node);
      node.classList.remove('g-wait');
      node.classList.add('g-deliver');
      say(lines[i]());
      await wait(1100);
      if (stop()) return;
      node.classList.add('g-focus');
      await wait(1600);
      node.classList.remove('g-focus', 'g-deliver');
    }
    if (stop()) return;
    nodes.slice(5).forEach(n => { n.classList.remove('g-wait'); n.classList.add('g-deliver'); });
    const row = board.querySelector('.urgent');
    if (row && row.querySelector('em.bad')) {
      document.body.classList.add('g-urgent');
      lamp.hidden = false;
      pointAt(row);
      row.classList.add('g-focus');
      say(t().alert(row.querySelector('b').textContent, row.querySelector('span').textContent, row.querySelector('em').textContent));
      await wait(6000);
      if (stop()) return;
      row.classList.remove('g-focus');
      document.body.classList.remove('g-urgent');
      lamp.hidden = true;
    } else {
      say(t().calm);
      await wait(2500);
    }
    if (stop()) return;
    finish();
    openChat();
  }

  // ---------- "Why?": the calculation on a blueprint ----------
  function blueprint(a) {
    const date = text => text.split('-').reverse().join('/');
    const dialog = h('dialog', { className: 'g-plan', dir: lang() === 'ar' ? 'rtl' : 'ltr' });
    const close = () => { dialog.close(); dialog.remove(); };
    const step = (label, value, i) => {
      const node = h('div', { className: 'g-step' }, h('small', { textContent: label }), h('b', { textContent: value }));
      node.style.setProperty('--i', i);
      return node;
    };
    dialog.append(h('h2', { textContent: t().title }), h('p', { textContent: `${a.reference} · ${a['label_' + lang()]}`, dir: 'auto' }),
      h('div', { className: 'g-sum' }, step(t().start, date(a.base_date), 0), h('i', { textContent: '+' }), step(t().add, `${a.offset_days} ${a.unit === 'working' ? t().working : t().days}`, 1),
        h('i', { textContent: '=' }), step(t().result, date(a.due_date), 2)),
      h('p', { textContent: `${t().source} : ${a['source_' + lang()] || '—'}` }), h('p', { className: 'g-small', textContent: t().note }),
      h('button', { type: 'button', className: 'btn solid', textContent: t().close, onclick: close }));
    dialog.oncancel = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }
  async function addWhy() {
    const rows = [...board.querySelectorAll('.urgent:not([data-why])')];
    if (!rows.length) return;
    rows.forEach(r => r.dataset.why = '1');
    let found;
    try {
      const { alerts } = await dbCall('/alerts');
      found = [...alerts.filter(a => a.state === 'late'), ...alerts.filter(a => a.state === 'due_soon')];
    } catch (e) { return; }
    rows.forEach((row, i) => {
      const a = found[i];
      if (!a || !row.isConnected) return;
      const why = h('button', { type: 'button', className: 'g-why', textContent: t().why, onclick: () => blueprint(a) });
      const line = h('div', { className: 'g-line' });
      row.replaceWith(line);
      line.append(row, why);
    });
  }

  // ---------- "what would you like to know?" : a scripted chat, answers read from the database ----------
  const C = {
    fr: { name: 'Votre guide', sub: 'Réponses préparées · sans IA', ask: 'Que voulez-vous savoir de plus ? Ou y a-t-il un projet que vous voulez visiter ?', write: 'Référence ou question…', send: 'Envoyer',
      late: 'Les retards', soon: 'Bientôt', money: 'Les montants', contracts: 'Marchés en cours', none: 'Rien à signaler.', open: 'Ouvrir le dossier', see: 'Voir la page', unknown: 'Je n’ai pas compris. Choisissez un projet ou un sujet ci-dessous.', status: 'Statut', estimate: 'Estimation', next: 'Prochaine échéance', progress: 'avancement', chat: '💬 Poser une question' },
    ar: { name: 'الدليل', sub: 'أجوبة معدة · دون ذكاء اصطناعي', ask: 'ماذا تريد أن تعرف أكثر؟ أو هل تريد زيارة مشروع معين؟', write: 'المرجع أو السؤال…', send: 'إرسال',
      late: 'المتأخرة', soon: 'القريبة', money: 'المبالغ', contracts: 'الصفقات الجارية', none: 'لا شيء.', open: 'فتح الملف', see: 'عرض الصفحة', unknown: 'لم أفهم. اختر مشروعا أو موضوعا.', status: 'الحالة', estimate: 'الكلفة', next: 'الأجل القادم', progress: 'التقدم', chat: '💬 اسأل' },
  };
  const c = () => C[lang()];
  const log = h('div', { className: 'g-log' }), chips = h('div', { className: 'g-chips' });
  const input = h('input', { maxLength: 200 });
  const send = h('button', { className: 'g-send', textContent: '➤' });
  const form = h('form', {}, input, send);
  const name = h('b'), sub = h('small');
  const chat = h('section', { className: 'g-chat', hidden: true }, h('header', {}, h('div', {}, name, sub),
    h('button', { type: 'button', textContent: '×', ariaLabel: 'Fermer', onclick: () => chat.hidden = true })), log, chips, form);
  document.body.append(chat);
  let data = null;
  const money = v => Number(v || 0).toLocaleString('fr-FR', { maximumFractionDigits: 3 });
  const date = text => text.split('-').reverse().join('/');
  const goTo = i => document.querySelectorAll('#menu button')[i]?.click();
  function message(from, text, actions = []) {
    log.append(h('div', { className: 'g-msg ' + from }, h('p', { textContent: text, dir: 'auto' }),
      ...actions.map(([label, run]) => h('button', { type: 'button', textContent: label, onclick: run }))));
    log.scrollTop = log.scrollHeight;
    if (from === 'him') say(text.length > 110 ? text.slice(0, 105) + '…' : text);
    if (from === 'him' && !mini.hidden) talk(text, small);
  }
  function project(p) {
    const next = data.alerts.filter(a => a.consultation_id === p.id && a.state !== 'done')[0];
    const contract = data.contracts.find(k => k.consultation_id === p.id);
    const status = tenders.labels(lang()).status[p.status];
    message('him', [`${p.reference} · ${p.object}`, `${c().status} : ${status}`, `${c().estimate} : ${money(p.estimate_dt)} DT`,
      contract ? `${contract.holder}, ${c().progress} ${contract.progress_percent} %` : '',
      next ? `${c().next} : ${next['label_' + lang()]}, ${date(next.due_date)}` : ''].filter(Boolean).join('\n'), [[c().open, () => alerts.file({ id: p.id }, lang())]]);
  }
  function answer(text) {
    const q = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const found = data.projects.find(p => q.includes(p.reference.toLowerCase())) || data.projects.find(p => {
      const words = p.object.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9\u0600-\u06ff]+/).filter(w => w.length > 4 && w !== 'exemple');
      return words.some(w => q.includes(w));
    });
    if (found) return project(found);
    const list = state => {
      const rows = data.alerts.filter(a => a.state === state);
      message('him', rows.length ? rows.slice(0, 5).map(a => `• ${a.reference} : ${a['label_' + lang()]} (${date(a.due_date)})`).join('\n') : c().none, [[c().see, () => goTo(2)]]);
    };
    if (/retard|depass|late|متاخر|متجاوز|تاخير/.test(q)) return list('late');
    if (/bientot|proche|soon|قريب/.test(q)) return list('due_soon');
    if (/montant|budget|estim|prix|مبلغ|مبالغ|كلفة/.test(q)) return message('him', `${c().estimate} : ${money(data.projects.reduce((s, p) => s + Number(p.estimate_dt || 0), 0))} DT\n${c().contracts} : ${money(data.contracts.reduce((s, k) => s + k.amount_ht_dt, 0))} DT HT`);
    if (/marche|contrat|execution|صفق|عقد/.test(q)) return message('him', data.contracts.length ? data.contracts.map(k => `• ${k.reference} : ${k.holder}, ${c().progress} ${k.progress_percent} %`).join('\n') : c().none, [[c().see, () => goTo(6)]]);
    message('him', c().unknown);
  }
  function ask(text) {
    message('me', text);
    answer(text);
  }
  async function openChat() {
    try {
      const [projects, a, contracts] = await Promise.all([dbCall('/consultations'), dbCall('/alerts'), dbCall('/contracts')]);
      data = { projects, alerts: a.alerts, contracts };
    } catch (e) { return; }
    if (guide.hidden && mini.hidden) return;
    name.textContent = c().name;
    sub.textContent = c().sub;
    input.placeholder = c().write;
    input.setAttribute('aria-label', c().write);
    send.setAttribute('aria-label', c().send);
    chat.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    log.replaceChildren();
    const chip = (label, run) => h('button', { type: 'button', textContent: label, onclick: run });
    chips.replaceChildren(...['late', 'soon', 'money', 'contracts'].map(key => chip(c()[key], () => {
      message('me', c()[key]);
      answer({ late: 'retard', soon: 'bientot', money: 'montant', contracts: 'marche' }[key]);
    })), ...data.projects.map(p => chip(p.reference, () => { message('me', p.reference); project(p); })));
    chat.hidden = false;
    pose('rest');
    message('him', c().ask);
  }
  form.onsubmit = event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || !data) return;
    input.value = '';
    ask(text);
  };

  // ---------- the small guide on the other pages ----------
  const TIPS = {
    fr: { tenders: 'Cherchez, filtrez ou ajoutez une consultation. « Dossier » montre son historique.', 'alerts-page': 'Chaque alerte montre son calcul et son origine. Les règles sont en bas.',
      penalties: 'Choisissez un marché : je montre la formule. Le calcul reste indicatif.', history: 'Qui a fait quoi, et quand. Rien ne se modifie ici.', rights: 'Le responsable choisit le profil de chaque agent.',
      contracts: 'La fiche de chaque marché : avancement, réceptions et décomptes.', article50: 'Indiquez la nature et la valeur TTC : je situe le seuil de l’article 50.' },
    ar: { tenders: 'ابحث أو أضف استشارة. «الملف» يبين تاريخها.', 'alerts-page': 'كل تنبيه يبين طريقة احتسابه ومصدره.', penalties: 'اختر صفقة لترى القاعدة. الاحتساب تقديري.', history: 'من فعل ماذا ومتى.',
      rights: 'المسؤول يحدد صفة كل عون.', contracts: 'بطاقة كل صفقة: التقدم والاستلام والكشوفات.', article50: 'أدخل الطبيعة والقيمة لمعرفة سقف الفصل 50.' },
  };
  const small = h('button', { type: 'button', className: 'g-small-figure', ariaLabel: 'Guide' });
  const mouth = face.cloneNode(true);
  const piece = (name, cls) => h('img', { className: cls, src: name, alt: '' });
  const holder = h('span', {}, piece('guide_leg_l.png', 'g-leg g-left'), piece('guide_leg_r.png', 'g-leg g-right'), piece('guide_top.png', ''), piece('guide_arm.png', 'g-arm'), mouth);
  small.append(holder);
  const tip = h('div', { className: 'g-tip', role: 'status' });
  const mini = h('div', { className: 'g-mini', hidden: true }, tip, small);
  document.body.append(mini);
  let shownPage = '', tipTimer = null, strollTimer = null, arriveTimer = null, x = null;

  // he strolls to another spot every few seconds, and waits while you are on him or chatting
  function walkTo(next, lift) {
    const distance = Math.abs(next - x);
    const seconds = Math.max(1.2, distance / 170);
    mini.style.transitionDuration = still.matches ? '0s' : seconds.toFixed(2) + 's';
    mini.style.left = next + 'px';
    mini.style.bottom = lift + 'px';
    x = next;
    small.classList.toggle('g-walking', !still.matches);
    small.classList.toggle('g-back', false);
    clearTimeout(arriveTimer);
    arriveTimer = setTimeout(() => {
      small.classList.remove('g-walking', 'g-hello');
      small.offsetWidth;
      small.classList.add('g-hello');                          // a wave on arriving
    }, seconds * 1000);
    return seconds;
  }
  function range() {
    const side = document.querySelector('.side').getBoundingClientRect();
    return lang() === 'ar' ? [10, Math.max(10, side.left - 170)] : [side.right + 10, Math.max(side.right + 10, innerWidth - 230)];
  }
  function stroll(travel = 0) {
    clearTimeout(strollTimer);
    if (mini.hidden || still.matches) return;
    strollTimer = setTimeout(() => {
      let moved = 0;
      if (chat.hidden && !mini.matches(':hover') && !document.hidden && !document.querySelector('dialog[open]')) {
        const [from, to] = range();
        let next = x;
        for (let i = 0; i < 8 && Math.abs(next - x) < Math.min(220, (to - from) / 2); i++) next = from + Math.random() * (to - from);
        moved = walkTo(Math.round(next), Math.round(Math.random() * 46));
      }
      stroll(moved);
    }, travel * 1000 + 1500);            // he stands for a second and a half, then moves on
  }
  small.onclick = () => { tip.hidden = true; openChat(); };
  const pages = Object.keys(TIPS.fr).map(id => document.getElementById(id)).filter(Boolean);
  function syncMini() {
    const open = pages.find(p => !p.hidden);
    const key = open ? `${open.id}|${lang()}` : '';
    mini.hidden = !open || innerWidth < 900;
    document.body.classList.toggle('with-mini', !mini.hidden);
    if (mini.hidden) clearTimeout(strollTimer);
    else {
      const [from, to] = range();
      if (x === null || x < from || x > to) { x = to; mini.style.transitionDuration = '0s'; mini.style.left = x + 'px'; mini.style.bottom = '4px'; }
      stroll();
    }
    if (key === shownPage) return;
    shownPage = key;
    chat.hidden = true;
    clearTimeout(tipTimer);
    if (mini.hidden) return;
    tip.textContent = TIPS[lang()][open.id];
    tip.hidden = false;
    small.classList.remove('g-hello');
    small.offsetWidth;
    small.classList.add('g-hello');
    talk(tip.textContent, small);
    tipTimer = setTimeout(() => tip.hidden = true, 9000);       // the bubble steps aside after a while
  }
  const watch = new MutationObserver(syncMini);
  pages.forEach(p => watch.observe(p, { attributes: true, attributeFilter: ['hidden'] }));
  new MutationObserver(syncMini).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  addEventListener('resize', syncMini);

  // ---------- when to appear ----------
  function sync() {
    const onBoard = !board.hidden && board.querySelector('.groups');
    const room = innerWidth >= 1200;
    const visible = Boolean(onBoard && room && !hidden);
    if (!visible && playing) finish();
    guide.hidden = !visible;
    recall.hidden = !(onBoard && room && hidden);
    recall.textContent = t().show;
    hide.textContent = t().hide;
    skip.textContent = playing ? t().skip : t().replay;
    document.body.classList.toggle('with-guide', visible);
    if (!onBoard) return;
    addWhy();
    // the show plays every time the page is opened; "Replay" starts it again
    if (visible && !playing && !played) {
      played = true;
      play();
    }
  }
  skip.onclick = () => { if (playing) { finish(); openChat(); } else play(); };
  figure.onclick = () => { if (!playing) openChat(); };      // a click on him reopens the chat
  hide.onclick = () => { hidden = true; finish(); sync(); };
  recall.onclick = () => { hidden = false; played = false; sync(); };      // he comes back with the whole show
  let queued = null;
  const later = () => { clearTimeout(queued); queued = setTimeout(sync, 150); };
  new MutationObserver(later).observe(board, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (playing) finish(); bubble.textContent = t().rest; later(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  addEventListener('resize', later);
  bubble.textContent = t().rest;
  later();
})();
