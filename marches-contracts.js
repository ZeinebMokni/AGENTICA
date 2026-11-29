// marches-contracts.js — contract follow-up (dates, progress, statements) and the Article 50 check.
const contractsPage = (() => {
  const T = {
    fr: { failed: 'Impossible de lire la base. Vérifiez le serveur puis reconnectez-vous.', add: '+ Nouveau marché', edit: 'Modifier', none: 'Aucun marché.', save: 'Enregistrer', close: 'Fermer', saved: 'Enregistré.', invalid: 'Vérifiez les champs obligatoires et les dates.', choose: 'Choisir…',
      tender: 'Consultation attribuée', holder: 'Titulaire', amount_ht_dt: 'Montant HT (DT)', duration_days: 'Durée (jours)', start_date: 'Début d’exécution', penalty_divisor: 'Taux de pénalité : 1 /', progress_percent: 'Avancement physique (%)',
      final_reception_date: 'Réception définitive', settlement_submitted_date: 'Règlement : soumis à la commission', settlement_complete_date: 'Dossier de règlement complet reçu', settlement_examined_date: 'Règlement examiné',
      payments: 'Décomptes et paiements', label: 'Libellé du décompte', amount_dt: 'Montant (DT)', received_date: 'Reçu / livré le', constated_date: 'Constaté le', mandated_date: 'Mandaté le', order_received_date: 'Ordre de paiement reçu', paid_date: 'Payé le', addPayment: 'Ajouter le décompte',
      a50: 'Procédure simplifiée (article 50)', nature: 'Nature de la commande', amountTtc: 'Valeur estimée TTC (DT)', check: 'Vérifier',
      cats: { works: 'Travaux', it: 'Études, fournitures et services informatiques / TIC', goods: 'Fournitures de biens et services, autres secteurs', studies: 'Études, autres secteurs' },
      within: 'La valeur est dans la fourchette de la procédure simplifiée.', below: 'La valeur est inférieure à la fourchette : appliquer les règles des seuils inférieurs.', above: 'La valeur dépasse la fourchette : la procédure simplifiée ne s’applique pas.',
      range: 'Fourchette', commission: 'Commission : commission d’achats spécifique aux marchés à procédure simplifiée (ouverture, évaluation et proposition d’attribution), art. 51.',
      warn: 'Décret n° 2014-1039, art. 50 et 51, d’après le cahier des charges : à vérifier sur la version applicable. L’éligibilité ne se conclut jamais sur le seul intitulé du besoin ; la décision revient à l’acheteur public.' },
    ar: { failed: 'تعذرت قراءة القاعدة.', add: '+ صفقة جديدة', edit: 'تعديل', none: 'لا توجد صفقة.', save: 'حفظ', close: 'إغلاق', saved: 'تم الحفظ.', invalid: 'تثبت من الخانات والتواريخ.', choose: 'اختر…',
      tender: 'الاستشارة المسندة', holder: 'صاحب الصفقة', amount_ht_dt: 'المبلغ دون الأداء (د)', duration_days: 'المدة (أيام)', start_date: 'بداية الإنجاز', penalty_divisor: 'نسبة الغرامة: 1 /', progress_percent: 'التقدم المادي (%)',
      final_reception_date: 'الاستلام النهائي', settlement_submitted_date: 'الختم: العرض على اللجنة', settlement_complete_date: 'ورود ملف الختم كاملا', settlement_examined_date: 'تم درس الختم',
      payments: 'الكشوفات والخلاص', label: 'عنوان الكشف', amount_dt: 'المبلغ (د)', received_date: 'تاريخ الورود / التسليم', constated_date: 'تاريخ المعاينة', mandated_date: 'تاريخ أمر الدفع', order_received_date: 'ورود أمر الدفع', paid_date: 'تاريخ الخلاص', addPayment: 'إضافة الكشف',
      a50: 'الإجراءات المبسطة (الفصل 50)', nature: 'طبيعة الطلب', amountTtc: 'القيمة التقديرية باعتبار الأداء (د)', check: 'تثبت',
      cats: { works: 'أشغال', it: 'دراسات وتزود وخدمات إعلامية', goods: 'تزود بمواد وخدمات في قطاعات أخرى', studies: 'دراسات في قطاعات أخرى' },
      within: 'القيمة ضمن مجال الإجراءات المبسطة.', below: 'القيمة دون المجال: تطبق قواعد الأسقف الدنيا.', above: 'القيمة تتجاوز المجال: لا تنطبق الإجراءات المبسطة.',
      range: 'المجال', commission: 'اللجنة: لجنة الشراءات الخاصة بالصفقات ذات الإجراءات المبسطة، الفصل 51.',
      warn: 'الأمر عدد 1039 لسنة 2014، الفصلان 50 و51 (للتثبت من الصيغة المعمول بها). القرار للمشتري العمومي.' },
  };
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== false && c !== ''));
    return node;
  };
  const money = v => v === null ? '—' : Number(v).toLocaleString('fr-FR', { maximumFractionDigits: 3 });
  const date = text => text ? text.split('-').reverse().join('/') : '—';
  const table = (head, rows) => h('div', { className: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ...head.map(textContent => h('th', { textContent })))),
    h('tbody', {}, ...rows.map(cells => h('tr', {}, ...cells.map(cell => h('td', {}, cell)))))));
  const canEdit = () => window.marketProfile && window.marketProfile !== 'reader';
  const PAYMENT_FIELDS = ['received_date', 'constated_date', 'mandated_date', 'order_received_date', 'paid_date'];

  async function show(box, lang, signedIn) {
    const t = T[lang];
    const fail = () => box.replaceChildren(h('p', { textContent: t.failed }));
    if (!signedIn) return fail();
    let list, all;
    try { [list, all] = await Promise.all([dbCall('/contracts'), dbCall('/consultations')]); } catch (e) { return fail(); }
    const reload = () => show(box, lang, true);

    function form(k) {
      const dialog = h('dialog', { className: 'wide', dir: lang === 'ar' ? 'rtl' : 'ltr' });
      const free = all.filter(c => c.status === 'awarded' && !list.some(x => x.consultation_id === c.id));
      const choose = h('select', {}, h('option', { value: '', textContent: t.choose }), ...free.map(c => h('option', { value: c.id, textContent: `${c.reference} · ${c.object}` })));
      const inputs = {};
      const field = (key, type, extra = {}) => {
        inputs[key] = h('input', { type, value: k?.[key] ?? '', ...extra });
        return h('label', {}, t[key], inputs[key]);
      };
      const message = h('p', { className: 'error wide', role: 'alert' });
      const node = h('form', { className: 'form', noValidate: true }, k ? null : h('label', { className: 'wide' }, t.tender, choose),
        field('holder', 'text', { maxLength: 150 }), field('amount_ht_dt', 'number', { min: 0, step: '0.001' }), field('duration_days', 'number', { min: 1 }), field('start_date', 'date'),
        field('penalty_divisor', 'number', { min: 1 }), field('progress_percent', 'number', { min: 0, max: 100, value: k?.progress_percent ?? 0 }),
        field('final_reception_date', 'date'), field('settlement_submitted_date', 'date'), field('settlement_complete_date', 'date'), field('settlement_examined_date', 'date'), message,
        h('div', { className: 'actions' }, h('button', { type: 'button', className: 'btn', textContent: t.close, onclick: () => { dialog.close(); dialog.remove(); } }), h('button', { className: 'btn solid', textContent: t.save })));
      node.onsubmit = async event => {
        event.preventDefault();
        const body = Object.fromEntries(Object.entries(inputs).map(([key, el]) => [key, el.value.trim()]));
        if (!k) body.consultation_id = choose.value;
        try {
          await dbCall(k ? '/contracts/' + k.id : '/contracts', k ? 'PUT' : 'POST', body);
          dialog.close();
          dialog.remove();
          reload();
        } catch (e) { message.textContent = t.invalid; }
      };
      dialog.append(h('h2', { textContent: k ? `${t.edit} ${k.reference}` : t.add }), node);
      if (k) dialog.append(h('h3', { textContent: t.payments }), paymentsBlock(k));
      document.body.append(dialog);
      dialog.showModal();
    }

    // statements: their dates start the delays of articles 101 and 103
    function paymentsBlock(k) {
      const holder = h('div');
      const draw = async () => {
        let rows;
        try { rows = await dbCall(`/contracts/${k.id}/payments`); } catch (e) { return holder.replaceChildren(h('p', { textContent: t.failed })); }
        const editor = p => {
          const inputs = { label: h('input', { type: 'text', maxLength: 100, value: p?.label ?? '' }), amount_dt: h('input', { type: 'number', min: 0, step: '0.001', value: p?.amount_dt ?? '' }),
            ...Object.fromEntries(PAYMENT_FIELDS.map(key => [key, h('input', { type: 'date', value: p?.[key] ?? '' })])) };
          const message = h('p', { className: 'error wide', role: 'alert' });
          const form = h('form', { className: 'form', noValidate: true }, ...Object.entries(inputs).map(([key, el]) => h('label', {}, t[key], el)), message,
            h('div', { className: 'actions' }, h('button', { className: 'btn', textContent: p ? t.save : t.addPayment })));
          form.onsubmit = async event => {
            event.preventDefault();
            const body = Object.fromEntries(Object.entries(inputs).map(([key, el]) => [key, el.value.trim()]));
            try {
              await dbCall(p ? '/payments/' + p.id : `/contracts/${k.id}/payments`, p ? 'PUT' : 'POST', body);
              draw();
            } catch (e) { message.textContent = t.invalid; }
          };
          return form;
        };
        holder.replaceChildren(...rows.map(p => h('details', {}, h('summary', { textContent: `${p.label} · ${money(p.amount_dt)} DT · ${date(p.received_date)}` }), editor(p))),
          h('details', {}, h('summary', { textContent: t.addPayment }), editor(null)));
      };
      draw();
      return holder;
    }

    box.replaceChildren(h('div', { className: 'tools' }, canEdit() ? h('button', { type: 'button', className: 'btn solid', textContent: t.add, onclick: () => form(null) }) : null),
      list.length ? table(['', t.holder, t.amount_ht_dt, t.start_date, t.progress_percent, ''], list.map(k => [h('b', { textContent: k.reference, dir: 'ltr' }), k.holder, money(k.amount_ht_dt), date(k.start_date), k.progress_percent + ' %',
        canEdit() ? h('button', { type: 'button', className: 'btn', textContent: t.edit, onclick: () => form(k) }) : ''])) : h('p', { textContent: t.none }));
  }

  function check(box, lang, signedIn) {
    const t = T[lang];
    if (!signedIn) return box.replaceChildren(h('p', { textContent: t.failed }));
    const category = h('select', {}, ...Object.entries(t.cats).map(([value, textContent]) => h('option', { value, textContent })));
    const amount = h('input', { type: 'number', min: 0, step: '0.001' });
    const output = h('div', { role: 'status' });
    const form = h('form', { className: 'calc', noValidate: true }, h('label', {}, t.nature, category), h('label', {}, t.amountTtc, amount), h('button', { className: 'btn solid', textContent: t.check }));
    form.onsubmit = async event => {
      event.preventDefault();
      try {
        const r = await dbCall('/article50', 'POST', { category: category.value, amount: Number(amount.value || NaN) });
        output.replaceChildren(h('div', { className: 'result' }, h('p', { textContent: t.cats[r.category] }), h('b', { textContent: money(r.amount) + ' DT' }), h('p', { textContent: t[r.result] }),
          h('p', { textContent: `${t.range} : ${money(r.min)} – ${money(r.max)} DT TTC` }), r.result === 'within' ? h('p', { textContent: t.commission }) : null));
      } catch (e) { output.replaceChildren(h('p', { className: 'error', textContent: t.invalid })); }
    };
    box.replaceChildren(h('h2', { textContent: t.a50 }), form, output, h('p', { className: 'note', textContent: t.warn }));
  }
  return { show, check };
})();
