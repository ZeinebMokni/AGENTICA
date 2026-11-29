// marches-alerts.js — alerts with their origin, reference date and rule (§3.4), the editable rules, and the tender file.
const alerts = (() => {
  const T = {
    fr: { states: { late: 'Dépassée', due_soon: 'Bientôt', on_time: 'À temps', done: 'Terminée' }, kinds: { legal: 'Délai légal', contractual: 'Délai contractuel', internal: 'Délai interne AFI', to_confirm: 'Nature à confirmer' },
      base: { planned_date: 'Date prévue', opening_date: 'Ouverture des offres', evaluation_sent_date: 'Envoi pour évaluation', contract_start: 'Début du contrat', commission_complete_date: 'Dossier complet reçu par la commission', works_received_date: 'Décompte reçu', supply_received_date: 'Livraison', constated_date: 'Constatation', order_received_date: 'Ordre de paiement reçu', final_reception_date: 'Réception définitive', settlement_complete_date: 'Dossier de règlement complet' },
      allStates: 'En cours (dépassées, bientôt, à temps)', allKinds: 'Tous les types', calc: 'Règle', source: 'Origine', days: 'jours', late: n => `${n} jour(s) de retard`, left: n => `${n} jour(s) restants`, today: 'Calculé au',
      none: 'Aucune alerte pour ce filtre.', failed: 'Impossible de lire la base. Vérifiez le serveur puis reconnectez-vous.', rules: 'Règles de calcul (modifiables)', rule: 'Règle', offset: 'Jours ajoutés', warn: 'Prévenir (jours avant)', active: 'Active', save: 'Enregistrer', saved: 'Enregistré',
      notCovered: 'Pas encore couverts : invitations des commissions (art. 51 et 58), notification des motifs (art. 102), garanties, suspensions et prorogations.', file: 'Dossier', timeline: 'Étapes', deadlines: 'Échéances', history: 'Historique', noHistory: 'Aucune modification enregistrée.', close: 'Fermer', create: 'Création', update: 'Modification' },
    ar: { states: { late: 'تجاوزت الأجل', due_soon: 'قريبا', on_time: 'في الآجال', done: 'منتهية' }, kinds: { legal: 'أجل قانوني', contractual: 'أجل تعاقدي', internal: 'أجل داخلي', to_confirm: 'الصفة للتأكيد' },
      base: { planned_date: 'التاريخ المبرمج', opening_date: 'فتح العروض', evaluation_sent_date: 'الإحالة للتقييم', contract_start: 'بداية العقد', commission_complete_date: 'ورود الملف كاملا للجنة', works_received_date: 'ورود الكشف', supply_received_date: 'التسليم', constated_date: 'المعاينة', order_received_date: 'ورود أمر الدفع', final_reception_date: 'الاستلام النهائي', settlement_complete_date: 'ملف الختم الكامل' },
      allStates: 'الجارية', allKinds: 'كل الأنواع', calc: 'القاعدة', source: 'المصدر', days: 'يوما', late: n => `تأخير ${n} يوم`, left: n => `بقي ${n} يوم`, today: 'احتسبت يوم',
      none: 'لا توجد تنبيهات.', failed: 'تعذرت قراءة القاعدة. تثبت من الخادم وأعد تسجيل الدخول.', rules: 'قواعد الاحتساب (قابلة للتعديل)', rule: 'القاعدة', offset: 'الأيام المضافة', warn: 'التنبيه قبل (أيام)', active: 'مفعلة', save: 'حفظ', saved: 'تم الحفظ',
      notCovered: 'لم تشمل بعد: استدعاءات اللجان والضمانات وتعليق وتمديد الآجال.', file: 'الملف', timeline: 'المراحل', deadlines: 'الآجال', history: 'السجل', noHistory: 'لا توجد تعديلات.', close: 'إغلاق', create: 'إنشاء', update: 'تعديل' },
  };
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== false && c !== ''));
    return node;
  };
  const day = text => text ? text.split('-').reverse().join('/') : '—';
  let box, lang = 'fr', rulesOpen = false;
  const filter = { state: '', kind: '' };
  const t = () => T[lang];

  function card(a, withTender = true) {
    return h('article', { className: 'alert ' + a.state },
      h('div', { className: 'head' }, h('b', { dir: 'auto', textContent: (withTender ? a.reference + ' · ' : '') + a['label_' + lang] }),
        h('span', { className: 'chip', textContent: t().states[a.state] }), h('span', { className: 'chip', textContent: t().kinds[a.kind] })),
      withTender ? h('p', { textContent: a.object, dir: 'auto' }) : null,
      h('p', { textContent: `${day(a.due_date)}${a.state === 'done' ? '' : ' · ' + (a.days_left < 0 ? t().late(-a.days_left) : t().left(a.days_left))}` }),
      h('small', { textContent: `${t().calc} : ${t().base[a.base_field]} ${day(a.base_date)} + ${a.offset_days} ${a.unit === 'working' ? (lang === 'ar' ? 'يوم عمل' : 'jours ouvrables') : t().days} = ${day(a.due_date)}` }),
      h('small', { textContent: `${t().source} : ${a['source_' + lang] || '—'}` }));
  }

  function rulesPanel(rules) {
    const rows = rules.map(rule => {
      const number = (value, label) => h('input', { type: 'number', min: 0, step: 1, value, ariaLabel: `${label} ${rule['label_' + lang]}` });
      const offset = number(rule.offset_days, t().offset), warn = number(rule.warn_days, t().warn);
      const active = h('input', { type: 'checkbox', checked: Boolean(rule.active), ariaLabel: t().active });
      const save = h('button', { type: 'button', className: 'btn', textContent: t().save });
      const needsNote = rule.code === 'EVALUATION';
      const noteReference = h('input', { type: 'text', maxLength: 100, value: rule.note_reference || '', placeholder: lang === 'ar' ? 'مرجع المذكرة' : 'Référence de la note', ariaLabel: 'note' });
      const noteDate = h('input', { type: 'date', value: rule.note_date || '', ariaLabel: 'date de la note' });
      save.onclick = async () => {
        save.disabled = true;
        try {
          await dbCall('/rules/' + rule.code, 'PUT', { offset_days: Number(offset.value), warn_days: Number(warn.value), active: active.checked, note_reference: noteReference.value, note_date: noteDate.value });
          show(box, lang, true);
        } catch (e) {
          save.disabled = false;
          save.textContent = '⚠ ' + t().save;
        }
      };
      if (window.marketProfile !== 'responsible') { offset.disabled = warn.disabled = active.disabled = true; save.hidden = true; }
      return h('tr', {}, h('td', {}, rule['label_' + lang], h('br'), h('span', { className: 'chip', textContent: t().kinds[rule.kind] }), needsNote ? h('div', { className: 'notefields' }, noteReference, noteDate) : null),
        h('td', { textContent: t().base[rule.base_field] }), h('td', {}, offset), h('td', {}, warn), h('td', {}, active), h('td', {}, save));
    });
    const panel = h('details', { open: rulesOpen }, h('summary', { textContent: t().rules }),
      h('div', { className: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ...[t().rule, '', t().offset, t().warn, t().active, ''].map(textContent => h('th', { textContent })))), h('tbody', {}, ...rows))));
    panel.ontoggle = () => rulesOpen = panel.open;
    return panel;
  }

  async function show(target, code, signedIn) {
    box = target;
    lang = code;
    if (!signedIn) return box.replaceChildren(h('p', { textContent: t().failed }));
    let data, rules;
    try {
      [data, rules] = await Promise.all([dbCall('/alerts'), dbCall('/rules')]);
    } catch (e) {
      return box.replaceChildren(h('p', { textContent: t().failed }));
    }
    const states = h('select', { ariaLabel: 'state' }, h('option', { value: '', textContent: t().allStates }),
      ...Object.entries(t().states).map(([value, textContent]) => h('option', { value, textContent })));
    const kinds = h('select', { ariaLabel: 'type' }, h('option', { value: '', textContent: t().allKinds }),
      ...Object.entries(t().kinds).map(([value, textContent]) => h('option', { value, textContent })));
    states.value = filter.state;
    kinds.value = filter.kind;
    const counts = h('p', { className: 'count', role: 'status' });
    const list = h('div');
    const fill = () => {
      const found = data.alerts.filter(a => (filter.state ? a.state === filter.state : a.state !== 'done') && (!filter.kind || a.kind === filter.kind));
      const of = state => data.alerts.filter(a => a.state === state).length;
      counts.textContent = `${t().today} ${day(data.today)} · ${['late', 'due_soon', 'on_time', 'done'].map(s => `${t().states[s]} : ${of(s)}`).join(' · ')}`;
      list.replaceChildren(...(found.length ? found.map(a => card(a)) : [h('p', { textContent: t().none })]));
    };
    states.onchange = () => { filter.state = states.value; fill(); };
    kinds.onchange = () => { filter.kind = kinds.value; fill(); };
    const holiday = h('input', { type: 'date', ariaLabel: 'jour férié' });
    let days = [];
    try { days = await dbCall('/holidays'); } catch (e) {}
    const change = (value, remove) => dbCall('/holidays/' + value, 'PUT', { remove }).then(() => show(box, lang, true)).catch(() => {});
    const holidays = h('details', {}, h('summary', { textContent: lang === 'ar' ? `أيام العطل (${days.length})` : `Jours fériés (${days.length}) pour les jours ouvrables` }),
      h('p', {}, ...days.map(d => h('button', { type: 'button', className: 'btn', textContent: day(d.day) + (window.marketProfile === 'responsible' ? ' ✕' : ''), onclick: () => window.marketProfile === 'responsible' && change(d.day, true) }))),
      window.marketProfile === 'responsible' ? h('div', { className: 'tools' }, holiday, h('button', { type: 'button', className: 'btn', textContent: '+', onclick: () => holiday.value && change(holiday.value, false) })) : null);
    box.replaceChildren(h('div', { className: 'tools' }, states, kinds), counts, list, h('p', { className: 'note', textContent: t().notCovered }), rulesPanel(rules), holidays);
    fill();
  }

  // the file of one tender
  async function file(row, code) {
    lang = code;
    const dialog = h('dialog', { className: 'wide', dir: lang === 'ar' ? 'rtl' : 'ltr' });
    const close = h('button', { type: 'button', className: 'btn solid', textContent: t().close, onclick: () => dialog.close() });
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    try {
      const data = await dbCall(`/consultations/${row.id}/file`);
      const fields = tenders.labels(lang).f;
      const value = v => v === null || v === '' ? '—' : /^\d{4}-\d{2}-\d{2}$/.test(v) ? day(v) : String(v);
      const lines = entry => {
        let details = {};
        try { details = JSON.parse(entry.details) || {}; } catch (e) {}
        return entry.action === 'update' ? Object.entries(details).map(([key, [before, after]]) => `${fields[key] || key} : ${value(before)} → ${value(after)}`).join(' ; ') : '';
      };
      dialog.append(h('h2', { textContent: `${t().file} ${data.tender.reference}` }), h('p', { textContent: data.tender.object, dir: 'auto' }),
        h('h3', { textContent: t().timeline }), h('ol', { className: 'timeline' }, ...['planned_date', 'published_date', 'opening_date', 'evaluation_sent_date', 'evaluation_received_date']
          .map(key => h('li', { className: data.tender[key] ? '' : 'empty-step' }, h('span', { textContent: fields[key] }), h('b', { textContent: day(data.tender[key]) })))),
        h('h3', { textContent: t().deadlines }), ...(data.deadlines.length ? data.deadlines.map(a => card(a, false)) : [h('p', { textContent: t().none })]),
        h('h3', { textContent: t().history }), ...(data.history.length ? data.history.map(e => h('p', { className: 'count', dir: 'auto', textContent: `${e.at} · ${e.name || '—'} · ${t()[e.action] || e.action} ${lines(e)}` })) : [h('p', { className: 'count', textContent: t().noHistory })]),
        close);
    } catch (e) {
      dialog.append(h('p', { textContent: t().failed }), close);
    }
    dialog.showModal();
  }
  return { show, file, only: state => Object.assign(filter, { state, kind: '' }) };
})();
