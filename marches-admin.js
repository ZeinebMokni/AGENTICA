// marches-admin.js — history of operations and access profiles (§4: traceability, users and rights).
const admin = (() => {
  const T = {
    fr: { failed: 'Impossible de lire la base. Vérifiez le serveur puis reconnectez-vous.', search: 'Rechercher (référence, personne)', all: 'Toutes les opérations', date: 'Date', who: 'Personne', action: 'Opération', what: 'Sur', details: 'Détail', none: 'Aucune opération.', last: 'Les 300 dernières opérations, en lecture seule.',
      actions: { create: 'Création', update: 'Modification', view: 'Consultation du dossier', calculate: 'Calcul' }, entities: { consultation: 'Consultation', rule: 'Règle', penalty: 'Pénalité', right: 'Droit d’accès' },
      account: 'Compte', profile: 'Profil', profiles: { reader: 'Lecture seule', editor: 'Saisie', responsible: 'Responsable' }, saved: 'Enregistré', you: 'votre compte', disabled: 'désactivé',
      help: 'Lecture seule : consulte. Saisie : ajoute et modifie les consultations. Responsable : modifie aussi les règles de délais et les droits.' },
    ar: { failed: 'تعذرت قراءة القاعدة. تثبت من الخادم وأعد تسجيل الدخول.', search: 'بحث (المرجع، الشخص)', all: 'كل العمليات', date: 'التاريخ', who: 'المستعمل', action: 'العملية', what: 'على', details: 'التفاصيل', none: 'لا توجد عمليات.', last: 'آخر 300 عملية، للاطلاع فقط.',
      actions: { create: 'إنشاء', update: 'تعديل', view: 'اطلاع على الملف', calculate: 'احتساب' }, entities: { consultation: 'استشارة', rule: 'قاعدة', penalty: 'غرامة', right: 'حق نفاذ' },
      account: 'الحساب', profile: 'الصفة', profiles: { reader: 'اطلاع فقط', editor: 'إدخال', responsible: 'مسؤول' }, saved: 'تم الحفظ', you: 'حسابك', disabled: 'معطل',
      help: 'اطلاع: قراءة فقط. إدخال: إضافة وتعديل الاستشارات. مسؤول: تعديل القواعد والحقوق أيضا.' },
  };
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(c => c !== null && c !== false && c !== ''));
    return node;
  };
  const table = (head, rows) => h('div', { className: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ...head.map(textContent => h('th', { textContent })))),
    h('tbody', {}, ...rows.map(cells => h('tr', {}, ...cells.map(cell => h('td', {}, cell)))))));
  const text = details => {
    try {
      return Object.entries(JSON.parse(details) || {}).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.map(v => v ?? '—').join(' → ') : typeof value === 'object' ? JSON.stringify(value) : value ?? '—'}`).join(' ; ');
    } catch (e) { return ''; }
  };

  async function history(box, lang, signedIn) {
    const t = T[lang];
    const fail = () => box.replaceChildren(h('p', { textContent: t.failed }));
    if (!signedIn) return fail();
    let rows;
    try { rows = await dbCall('/history'); } catch (e) { return fail(); }
    const search = h('input', { type: 'search', placeholder: t.search, ariaLabel: t.search });
    const kind = h('select', { ariaLabel: t.action }, h('option', { value: '', textContent: t.all }), ...Object.entries(t.actions).map(([value, textContent]) => h('option', { value, textContent })));
    const list = h('div');
    const fill = () => {
      const wanted = search.value.trim().toLowerCase();
      const found = rows.filter(r => (!kind.value || r.action === kind.value) && (!wanted || `${r.reference || ''} ${r.name || ''} ${r.details || ''}`.toLowerCase().includes(wanted)));
      list.replaceChildren(found.length ? table([t.date, t.who, t.action, t.what, t.details], found.map(r => [r.at, r.name || '—', t.actions[r.action] || r.action,
        `${t.entities[r.entity] || r.entity || ''} ${r.reference || ''}`, h('small', { textContent: r.action === 'view' ? '' : text(r.details), dir: 'auto' })])) : h('p', { textContent: t.none }));
    };
    search.oninput = kind.onchange = fill;
    box.replaceChildren(h('div', { className: 'tools' }, search, kind), h('p', { className: 'count', textContent: t.last }), list);
    fill();
  }

  async function rights(box, lang, signedIn) {
    const t = T[lang];
    const fail = () => box.replaceChildren(h('p', { textContent: t.failed }));
    if (!signedIn) return fail();
    let users, me;
    try { [users, me] = await Promise.all([dbCall('/market/users'), dbCall('/market/me')]); } catch (e) { return fail(); }
    const note = h('p', { className: 'count', role: 'status' });
    box.replaceChildren(h('p', { textContent: t.help }), table([t.account, t.profile], users.map(u => {
      const choose = h('select', { ariaLabel: `${t.profile} ${u.email}`, disabled: u.id === me.id }, ...Object.entries(t.profiles).map(([value, textContent]) => h('option', { value, textContent })));
      choose.value = u.profile;
      choose.onchange = async () => {
        try {
          await dbCall('/market/users/' + u.id, 'PUT', { profile: choose.value });
          u.profile = choose.value;
          note.textContent = `${t.saved} : ${u.email}`;
        } catch (e) {
          choose.value = u.profile;
          note.textContent = t.failed;
        }
      };
      const extra = [u.id === me.id ? t.you : '', u.active ? '' : t.disabled].filter(Boolean).join(', ');
      return [h('div', {}, h('b', { textContent: u.name || u.email }), h('br'), h('small', { textContent: u.email + (extra ? ` (${extra})` : ''), dir: 'ltr' })), choose];
    })), note);
  }
  return { history, rights };
})();
