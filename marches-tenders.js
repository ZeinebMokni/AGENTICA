// marches-tenders.js — tender list (search, filters) and the add / edit form.
const tenders = (() => {
  const NATURES = ['works', 'studies', 'supplies', 'services'];
  const STATUSES = ['planned', 'published', 'opened', 'evaluation', 'awarded', 'unsuccessful', 'not_programmed'];
  const T = {
    fr: { search: 'Rechercher une référence ou un objet', allNature: 'Toutes les natures', allStatus: 'Tous les statuts', add: '+ Nouvelle consultation', count: 'consultation(s)',
      none: 'Aucune consultation ne correspond.', loading: 'Chargement…', failed: 'Impossible de lire la base. Vérifiez le serveur puis reconnectez-vous.', edit: 'Modifier',
      newTitle: 'Nouvelle consultation', editTitle: 'Modifier la consultation', save: 'Enregistrer', cancel: 'Annuler', saved: 'Consultation enregistrée.', choose: 'Choisir…',
      f: { reference: 'Référence', object: 'Objet', nature: 'Nature', estimate_dt: 'Estimation (DT)', status: 'Statut', planned_date: 'Date prévue (plan annuel)', published_date: 'Publication sur TUNEPS', opening_date: 'Ouverture des offres', evaluation_sent_date: 'Envoi pour évaluation', evaluation_received_date: 'Réception du rapport d’évaluation', commission_complete_date: 'Dossier complet reçu par la commission de contrôle', commission_opinion_date: 'Avis de la commission de contrôle' },
      nature: { works: 'Travaux', studies: 'Études', supplies: 'Fournitures', services: 'Services' },
      status: { planned: 'Programmée', published: 'Publiée', opened: 'Offres ouvertes', evaluation: 'En évaluation', awarded: 'Attribuée', unsuccessful: 'Infructueuse', not_programmed: 'Non programmée' },
      errors: { required: 'Champ obligatoire.', used: 'Cette référence existe déjà.', number: 'Montant non valide.', date: 'Date non valide.', order: 'Cette date précède l’étape précédente.', needed: 'Obligatoire pour ce statut.' } },
    ar: { search: 'ابحث بالمرجع أو الموضوع', allNature: 'كل الأنواع', allStatus: 'كل الحالات', add: '+ استشارة جديدة', count: 'استشارة',
      none: 'لا توجد استشارة مطابقة.', loading: 'جار التحميل…', failed: 'تعذرت قراءة القاعدة. تثبت من الخادم وأعد تسجيل الدخول.', edit: 'تعديل',
      newTitle: 'استشارة جديدة', editTitle: 'تعديل الاستشارة', save: 'حفظ', cancel: 'إلغاء', saved: 'تم حفظ الاستشارة.', choose: 'اختر…',
      f: { reference: 'المرجع', object: 'الموضوع', nature: 'النوع', estimate_dt: 'الكلفة التقديرية (د)', status: 'الحالة', planned_date: 'التاريخ المبرمج', published_date: 'النشر على تونابس', opening_date: 'فتح العروض', evaluation_sent_date: 'الإحالة للتقييم', evaluation_received_date: 'ورود تقرير التقييم', commission_complete_date: 'ورود الملف كاملا للجنة المراقبة', commission_opinion_date: 'رأي لجنة المراقبة' },
      nature: { works: 'أشغال', studies: 'دراسات', supplies: 'تزود', services: 'خدمات' },
      status: { planned: 'مبرمجة', published: 'منشورة', opened: 'فتحت العروض', evaluation: 'في التقييم', awarded: 'مسندة', unsuccessful: 'غير مثمرة', not_programmed: 'غير مبرمجة' },
      errors: { required: 'خانة إجبارية.', used: 'هذا المرجع موجود.', number: 'مبلغ غير صحيح.', date: 'تاريخ غير صحيح.', order: 'هذا التاريخ يسبق المرحلة السابقة.', needed: 'إجباري لهذه الحالة.' } },
  };
  let box, lang = 'fr', rows = null, shownLang = '';
  const filter = { text: '', nature: '', status: '' };
  const t = () => T[lang];
  // text is always inserted as text, never as HTML
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== false && c !== ''));
    return node;
  };
  const select = (options, value, first, label) => {
    const node = h('select', { ariaLabel: label }, h('option', { value: '', textContent: first }), ...Object.entries(options).map(([v, textContent]) => h('option', { value: v, textContent })));
    node.value = value;
    return node;
  };
  const day = text => text ? text.split('-').reverse().join('/') : '—';
  const money = value => value === null ? '—' : Number(value).toLocaleString('fr-FR', { maximumFractionDigits: 3 });

  function draw(message = '') {
    const search = h('input', { type: 'search', value: filter.text, placeholder: t().search, ariaLabel: t().search });
    const nature = select(t().nature, filter.nature, t().allNature, t().f.nature);
    const status = select(t().status, filter.status, t().allStatus, t().f.status);
    const count = h('p', { className: 'count', role: 'status' });
    const body = h('div', { className: 'scroll' });
    const fill = () => {
      const wanted = filter.text.trim().toLowerCase();
      const found = rows.filter(r => (!wanted || (r.reference + ' ' + r.object).toLowerCase().includes(wanted))
        && (!filter.nature || r.nature === filter.nature) && (!filter.status || r.status === filter.status));
      count.textContent = `${message ? message + ' · ' : ''}${found.length} / ${rows.length} ${t().count}`;
      const heads = ['reference', 'object', 'nature', 'estimate_dt', 'planned_date', 'opening_date', 'status'];
      body.replaceChildren(found.length ? h('table', {}, h('thead', {}, h('tr', {}, ...heads.map(k => h('th', { textContent: t().f[k] })), h('th'))),
        h('tbody', {}, ...found.map(r => h('tr', {}, h('td', { textContent: r.reference, dir: 'ltr' }), h('td', { textContent: r.object, dir: 'auto' }),
          h('td', { textContent: t().nature[r.nature] }), h('td', { textContent: money(r.estimate_dt) }), h('td', { textContent: day(r.planned_date) }),
          h('td', { textContent: day(r.opening_date) }), h('td', {}, h('span', { className: 'state ' + r.status, textContent: t().status[r.status] })),
          h('td', { className: 'buttons' }, h('button', { type: 'button', className: 'btn', textContent: lang === 'ar' ? 'الملف' : 'Dossier', onclick: () => alerts.file(r, lang) }),
            window.marketProfile === 'reader' ? null : h('button', { type: 'button', className: 'btn', textContent: t().edit, onclick: () => form(r) })))))) : h('p', { textContent: t().none }));
    };
    search.oninput = () => { filter.text = search.value; fill(); };
    nature.onchange = () => { filter.nature = nature.value; fill(); };
    status.onchange = () => { filter.status = status.value; fill(); };
    box.replaceChildren(h('div', { className: 'tools' }, search, nature, status, window.marketProfile === 'reader' ? null : h('button', { type: 'button', className: 'btn solid', textContent: t().add, onclick: () => form(null) })), count, body);
    fill();
  }

  function form(row) {
    const inputs = {}, errors = {};
    const field = (key, node, wide = false) => {
      inputs[key] = node;
      errors[key] = h('span', { className: 'error', id: 'error-' + key });
      node.name = key;
      node.setAttribute('aria-describedby', 'error-' + key);
      return h('label', { className: wide ? 'wide' : '' }, t().f[key], node, errors[key]);
    };
    const input = (type, key, extra = {}) => h('input', { type, value: row?.[key] ?? '', ...extra });
    const save = h('button', { className: 'btn solid', textContent: t().save });
    const general = h('p', { className: 'error wide', role: 'alert' });
    const dialog = h('dialog', { dir: lang === 'ar' ? 'rtl' : 'ltr' });
    const node = h('form', { className: 'form', noValidate: true },
      field('reference', input('text', 'reference', { maxLength: 30 })),
      field('nature', select(t().nature, row?.nature ?? '', t().choose, t().f.nature)),
      field('object', input('text', 'object', { maxLength: 255, dir: 'auto' }), true),
      field('estimate_dt', input('number', 'estimate_dt', { min: 0, step: '0.001' })),
      field('status', select(t().status, row?.status ?? 'planned', t().choose, t().f.status)),
      ...['planned_date', 'published_date', 'opening_date', 'evaluation_sent_date', 'evaluation_received_date', 'commission_complete_date', 'commission_opinion_date'].map(key => field(key, input('date', key))),
      general, h('div', { className: 'actions' }, h('button', { type: 'button', className: 'btn', textContent: t().cancel, onclick: () => dialog.close() }), save));
    const mark = found => Object.keys(inputs).forEach(key => {
      errors[key].textContent = found[key] ? t().errors[found[key]] || found[key] : '';
      inputs[key].setAttribute('aria-invalid', Boolean(found[key]));
    });
    node.onsubmit = async event => {
      event.preventDefault();
      mark({});
      general.textContent = '';
      const values = Object.fromEntries(Object.entries(inputs).map(([key, el]) => [key, el.value.trim()]));
      const missing = Object.fromEntries(['reference', 'object', 'nature', 'status'].filter(k => !values[k]).map(k => [k, 'required']));
      if (Object.keys(missing).length) return mark(missing);
      save.disabled = true;
      try {
        // dbCall hides the field errors, so this request is made directly
        const reply = await fetch(`${DB_API}/consultations${row ? '/' + row.id : ''}`, { method: row ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + DB_TOKEN }, body: JSON.stringify(values) });
        const data = await reply.json();
        if (!reply.ok) {
          if (data.errors) return mark(data.errors);
          throw new Error();
        }
        rows = await dbCall('/consultations');
        dialog.close();
        draw(t().saved);
      } catch (e) {
        general.textContent = t().failed;
      } finally {
        save.disabled = false;
      }
    };
    dialog.append(h('h2', { textContent: row ? t().editTitle : t().newTitle }), node);
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    inputs.reference.focus();
  }

  async function show(target, code, signedIn) {
    box = target;
    lang = code;
    if (!signedIn) { box.replaceChildren(h('p', { textContent: t().failed })); return; }
    if (rows && shownLang === lang && box.childElementCount) return draw();
    shownLang = lang;
    if (!rows) box.replaceChildren(h('p', { textContent: t().loading }));
    try {
      rows = await dbCall('/consultations');
      draw();
    } catch (e) {
      box.replaceChildren(h('p', { textContent: t().failed }));
    }
  }
  return { show, labels: code => T[code], only: status => Object.assign(filter, { text: '', nature: '', status }) };
})();
