// marches-dashboard.js — management dashboard (§3.4) and indicative late penalty calculator (§3.2).
const board = (() => {
  const T = {
    fr: { failed: 'Impossible de lire la base. Vérifiez le serveur puis reconnectez-vous.', asOf: 'Situation au', print: '🖨 Imprimer / PDF',
      total: 'Consultations', planned: 'Programmées, non publiées', running: 'En cours', done: 'Réalisées (attribuées)', unsuccessful: 'Infructueuses', notProg: 'Non programmées',
      late: 'Échéances dépassées', soon: 'Échéances proches', estimate: 'Estimations (DT)', amount: 'Marchés signés HT (DT)', progress: 'Avancement des procédures',
      critical: 'Points les plus urgents', noCritical: 'Aucune échéance dépassée ou proche.', lateBy: n => `${n} j de retard`, leftBy: n => `${n} j restants`,
      execution: 'Marchés en cours d’exécution', noContract: 'Aucun marché.', work: 'Travaux', time: 'Délai', end: 'Fin prévue', holder: 'Titulaire', amountShort: 'Montant HT', situation: 'Situation',
      behind: n => `Retard d’avancement : ${n} points`, onTrack: 'Avancement conforme au délai écoulé', overdue: n => `Délai dépassé de ${n} j`,
      plan: 'Plan annuel : prévu et réel', plannedDate: 'Prévu', real: 'Publié', gap: 'Écart (jours)', notYet: 'pas encore',
      missing: 'Non couverts : Conseil d’Administration, engagements financiers et simulations.',
      ref: 'Référence', contract: 'Marché', manual: 'Saisie libre', amountField: 'Montant final HT (DT)', rate: 'Taux de la clause : 1 /', daysField: 'Jours de retard', compute: 'Calculer', penalty: 'Pénalité indicative',
      formula: 'Formule : montant HT × (1 / taux) × jours de retard, plafonnée à 5 % du montant HT', calculation: 'Calcul', cap: 'Plafond de 5 %', capped: 'Le plafond de 5 % est atteint.', uncapped: 'Sous le plafond.',
      warn: 'Calcul indicatif, à vérifier et valider par le responsable habilité. Vérifiez le taux dans le contrat. Le cas d’un retard sur une partie seulement des travaux est à apprécier selon le contrat.', invalid: 'Saisissez un montant, un taux et un nombre de jours valides.', title: 'Calcul des pénalités de retard' },
    ar: { failed: 'تعذرت قراءة القاعدة. تثبت من الخادم وأعد تسجيل الدخول.', asOf: 'الوضعية يوم', print: '🖨 طباعة',
      total: 'الاستشارات', planned: 'مبرمجة ولم تنشر', running: 'جارية', done: 'منجزة (مسندة)', unsuccessful: 'غير مثمرة', notProg: 'غير مبرمجة',
      late: 'آجال متجاوزة', soon: 'آجال قريبة', estimate: 'الكلفة التقديرية (د)', amount: 'الصفقات الممضاة دون الأداء (د)', progress: 'تقدم الإجراءات',
      critical: 'النقاط الأكثر استعجالا', noCritical: 'لا توجد آجال متجاوزة أو قريبة.', lateBy: n => `تأخير ${n} يوم`, leftBy: n => `بقي ${n} يوم`,
      execution: 'الصفقات في طور الإنجاز', noContract: 'لا توجد صفقة.', work: 'الأشغال', time: 'المدة', end: 'نهاية الأجل', holder: 'صاحب الصفقة', amountShort: 'المبلغ', situation: 'الوضعية',
      behind: n => `تأخر في التقدم: ${n} نقطة`, onTrack: 'التقدم مطابق للمدة المنقضية', overdue: n => `تجاوز الأجل بـ ${n} يوم`,
      plan: 'المخطط السنوي: المبرمج والفعلي', plannedDate: 'المبرمج', real: 'النشر', gap: 'الفارق (أيام)', notYet: 'لم ينشر',
      missing: 'لم تشمل بعد: مجلس الإدارة والتعهدات المالية والمحاكاة.',
      ref: 'المرجع', contract: 'الصفقة', manual: 'إدخال حر', amountField: 'المبلغ النهائي دون الأداء (د)', rate: 'نسبة العقد: 1 /', daysField: 'أيام التأخير', compute: 'احسب', penalty: 'غرامة تقديرية',
      formula: 'القاعدة: المبلغ دون الأداء × (1 / النسبة) × أيام التأخير، على أن لا تتجاوز 5%', calculation: 'الحساب', cap: 'سقف 5%', capped: 'بلغت الغرامة السقف.', uncapped: 'دون السقف.',
      warn: 'احتساب تقديري يخضع لتثبت ومصادقة المسؤول المؤهل. تثبت من النسبة في العقد. التأخير في جزء من الأشغال يقدر حسب العقد.', invalid: 'أدخل مبلغا ونسبة وعدد أيام صحيحا.', title: 'احتساب غرامات التأخير' },
  };
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== false && c !== ''));
    return node;
  };
  const day = text => text ? text.split('-').reverse().join('/') : '—';
  const money = value => Number(value).toLocaleString('fr-FR', { maximumFractionDigits: 3 });
  const table = (head, rows) => h('div', { className: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ...head.map(textContent => h('th', { textContent })))),
    h('tbody', {}, ...rows.map(cells => h('tr', {}, ...cells.map(cell => h('td', {}, cell)))))));
  const panel = (title, ...content) => h('section', { className: 'glass panel' }, h('h2', { textContent: title }), ...content);
  const bar = (label, value, max, className = '') => {
    const fill = h('i');
    fill.dataset.width = Math.min(100, max ? value * 100 / max : 0) + '%';
    fill.style.width = fill.dataset.width;
    return h('div', { className: 'bar ' + className }, h('span', { textContent: label }), h('div', { className: 'track' }, fill), h('b', { textContent: max === 100 ? value + '%' : value }));
  };

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const goTo = page => document.querySelectorAll('#menu button')[page]?.click();
  // numbers count up to their value; the exact value is always written at the end
  function countUp(node, value, format) {
    node.textContent = format(value);
    if (still.matches || document.hidden || !value) return;
    const start = performance.now(), time = 800;
    const step = now => {
      const part = Math.min(1, (now - start) / time);
      node.textContent = format(part < 1 ? Math.round(value * (1 - (1 - part) ** 3)) : value);
      if (part < 1 && node.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => node.textContent = format(value), time + 200);
  }
  function grow(box) {
    if (still.matches) return;
    const bars = [...box.querySelectorAll('.track i')];
    bars.forEach(i => i.style.width = '0%');
    box.offsetWidth;                                     // the browser notes the starting width
    bars.forEach(i => i.style.width = i.dataset.width);
  }

  let timer = null, seen = '';

  async function show(box, lang, signedIn, quiet = false) {
    const t = T[lang];
    const fail = () => box.replaceChildren(panel('', h('p', { textContent: t.failed })));
    if (!signedIn) return fail();
    let d;
    try { d = await dbCall('/dashboard'); } catch (e) { return quiet ? undefined : fail(); }
    // every minute the figures are read again; the screen is only redrawn when something changed
    clearInterval(timer);
    timer = setInterval(() => {
      if (!box.isConnected || box.hidden) return clearInterval(timer);
      if (!document.hidden) show(box, document.documentElement.lang, true, true);
    }, 60000);
    const snapshot = lang + JSON.stringify(d);
    if (quiet && snapshot === seen) return;
    seen = snapshot;
    const status = tenders.labels(lang).status;
    const count = (...names) => d.byStatus.filter(s => names.includes(s.status)).reduce((sum, s) => sum + s.count, 0);
    const total = d.byStatus.reduce((sum, s) => sum + s.count, 0);
    const late = d.alerts.filter(a => a.state === 'late'), soon = d.alerts.filter(a => a.state === 'due_soon');
    const list = status => () => { tenders.only(status); goTo(1); };
    const deadlines = state => () => { alerts.only(state); goTo(2); };
    const urgent = [...late, ...soon].slice(0, 4);
    const short = lang === 'ar' ? { cons: 'الاستشارات', due: 'الآجال', money: 'المبالغ (د)', late: 'متجاوزة', soon: 'قريبة', est: 'تقديرية', signed: 'ممضاة' }
      : { cons: 'Consultations', due: 'Échéances', money: 'Montants (DT)', late: 'dépassées', soon: 'proches', est: 'estimés', signed: 'signés HT' };
    const figure = (value, label, open, className = '', format = String) => {
      const number = h('b');
      countUp(number, value, quiet ? () => format(value) : format);
      return h('button', { type: 'button', className: 'figure-button ' + className, onclick: open }, number, h('span', { textContent: label }));
    };
    const group = (title, i, ...content) => {
      const node = h('section', { className: 'glass group' + (quiet ? '' : ' enter') }, h('h2', { textContent: title }), ...content);
      node.style.setProperty('--i', i);
      return node;
    };
    const colours = { planned: '#8fd3ff', published: '#04b4e3', opened: '#0a6fa9', evaluation: '#ffed00', awarded: '#2fbf6a', unsuccessful: '#e94e1b', not_programmed: '#8a97a3' };
    const stack = h('div', { className: 'stack' }, ...Object.keys(status).filter(k => count(k)).map(k => {
      const part = h('i', { title: `${status[k]} : ${count(k)}` });
      part.style.cssText = `flex:${count(k)};background:${colours[k]}`;
      return part;
    }));
    const legend = h('div', { className: 'legend' }, ...Object.keys(status).map(k => {
      const dot = h('i');
      dot.style.background = colours[k];
      return h('button', { type: 'button', className: count(k) ? '' : 'zero', onclick: list(k) }, dot, `${count(k)} ${status[k]}`);
    }));
    // the date and the print button live in the page header, to save a line
    document.getElementById('board-tools')?.remove();
    document.querySelector('main > header').insertBefore(h('div', { id: 'board-tools' }, h('small', { textContent: `${t.asOf} ${day(d.today)}` }),
      h('button', { type: 'button', className: 'btn print', textContent: t.print, onclick: () => window.print() })), document.getElementById('status'));
    box.replaceChildren(
      h('div', { className: 'groups' },
        group(short.cons, 0, h('div', { className: 'line-total' }, figure(total, '', () => { tenders.only(''); goTo(1); }), stack), legend),
        group(short.due, 1, h('div', { className: 'pair' }, figure(late.length, short.late, deadlines('late'), 'red' + (late.length ? ' alarm' : '')), figure(soon.length, short.soon, deadlines('due_soon'), 'yellow'))),
        group(short.money, 2, h('div', { className: 'pair money' }, figure(d.byStatus.reduce((sum, x) => sum + x.estimate, 0), short.est, () => { tenders.only(''); goTo(1); }, '', money),
          figure(d.contracts.reduce((sum, k) => sum + k.amount_ht_dt, 0), short.signed, () => goTo(6), '', money)))),
      h('div', { className: 'two' },
        panel(t.progress, ...Object.keys(status).filter(s => count(s)).map(s => {
          const row = bar(status[s], count(s), total);
          const button = h('button', { type: 'button', className: 'row-button', onclick: list(s) }, row);
          return button;
        })),
        panel(t.critical, ...(urgent.length ? urgent.map((a, i) => {
          const row = h('button', { type: 'button', className: 'urgent' + (quiet ? '' : ' enter'), onclick: () => alerts.file({ id: a.consultation_id }, lang) },
            h('b', { textContent: a.reference, dir: 'ltr' }), h('span', { textContent: a['label_' + lang] }),
            h('em', { className: a.state === 'late' ? 'bad' : '', textContent: a.days_left < 0 ? t.lateBy(-a.days_left) : t.leftBy(a.days_left) }));
          row.style.setProperty('--i', i);
          return row;
        }) : [h('p', { textContent: t.noCritical })]))),
      h('div', { className: 'two lower' },
      panel(t.execution, d.contracts.length ? table([t.ref, t.holder, t.amountShort, t.end, '', t.situation], d.contracts.map(k => {
        const notes = [];
        if (k.days_late) notes.push(h('div', { className: 'bad', textContent: t.overdue(k.days_late) }));
        if (k.gap !== null) notes.push(h('div', { className: k.gap < 0 ? 'bad' : 'good', textContent: k.gap < 0 ? t.behind(-k.gap) : t.onTrack }));
        return [k.reference, k.holder, money(k.amount_ht_dt), day(k.end_date),
          h('div', { className: 'compare' }, bar(t.work, k.progress_percent, 100), bar(t.time, k.elapsed_percent ?? 0, 100, 'time')), h('div', {}, ...notes)];
      })) : h('p', { textContent: t.noContract })),
      panel(t.plan, table([t.ref, t.plannedDate, t.real, t.gap], d.planning.map(p => [p.reference, day(p.planned), p.published ? day(p.published) : t.notYet,
        h('span', { className: p.gap_days > 0 ? 'bad' : 'good', textContent: p.gap_days > 0 ? '+' + p.gap_days : p.gap_days })])))),
      h('p', { className: 'note', textContent: t.missing }));
    if (!quiet) grow(box);
  }

  async function penalties(box, lang, signedIn) {
    const t = T[lang];
    const fail = () => box.replaceChildren(h('p', { textContent: t.failed }));
    if (!signedIn) return fail();
    let contracts;
    try { contracts = await dbCall('/contracts'); } catch (e) { return fail(); }
    const choose = h('select', {}, h('option', { value: '', textContent: t.manual }), ...contracts.map(k => h('option', { value: k.id, textContent: `${k.reference} · ${k.holder}` })));
    const number = (min, step) => h('input', { type: 'number', min, step, required: true });
    const amount = number(0, '0.001'), divisor = number(1, 1), days = number(0, 1);
    const output = h('div', { role: 'status' });
    choose.onchange = () => {
      const k = contracts.find(x => String(x.id) === choose.value);
      amount.value = k ? k.amount_ht_dt : '';
      divisor.value = k ? k.penalty_divisor : '';
      days.value = k ? k.days_late : '';
      output.replaceChildren();
    };
    const label = (text, node) => h('label', {}, text, node);
    const form = h('form', { className: 'calc', noValidate: true }, label(t.contract, choose), label(t.amountField, amount), label(t.rate, divisor), label(t.daysField, days),
      h('button', { className: 'btn solid', textContent: t.compute }));
    form.onsubmit = async event => {
      event.preventDefault();
      const invalid = () => output.replaceChildren(h('p', { className: 'error', textContent: t.invalid }));
      if (!amount.value || !divisor.value || !days.value) return invalid();
      const k = contracts.find(x => String(x.id) === choose.value);
      try {
        const r = await dbCall('/penalty', 'POST', { amount: Number(amount.value), divisor: Number(divisor.value), days: Number(days.value), reference: k?.reference });
        output.replaceChildren(h('div', { className: 'result' }, h('p', { textContent: t.penalty }), h('b', { textContent: money(r.due) + ' DT' }),
          h('p', { textContent: t.formula }),
          h('p', { className: 'formula', dir: 'ltr', textContent: `${t.calculation} : ${money(r.amount)} × 1/${r.divisor} × ${r.days} = ${money(r.raw)} DT` }),
          h('p', { className: 'formula', dir: 'ltr', textContent: `${t.cap} : ${money(r.amount)} × 5 % = ${money(r.cap)} DT` }),
          h('p', { textContent: r.capped ? t.capped : t.uncapped })));
      } catch (e) {
        invalid();
      }
    };
    box.replaceChildren(h('h2', { textContent: t.title }), form, output, h('p', { className: 'note', textContent: t.warn }));
  }
  return { show, penalties };
})();
