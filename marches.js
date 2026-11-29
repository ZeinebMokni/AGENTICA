// Public procurement space, stage 1: sidebar, languages and the signed-in check. Content comes in stage 2.
(() => {
  const TEXTS = {
    fr: { space: 'Marchés publics', menu: ['Tableau de bord', 'Consultations', 'Alertes', 'Pénalités', 'Historique', 'Droits d’accès', 'Marchés', 'Seuil art. 50'], back: '← Espace Agent AFI', logout: 'Se déconnecter',
      soon: ['Les indicateurs arriveront à l’étape 4.', '', '', 'La calculatrice arrivera à l’étape 4.'],
      note: 'Outil d’aide à la décision : il n’élimine, n’attribue, ne signe et ne paie rien. Données d’exemple inventées.',
      ok: 'Connecté à la base', no: 'Serveur non connecté : reconnectez-vous', hello: 'Bonjour' },
    ar: { space: 'الصفقات العمومية', menu: ['لوحة القيادة', 'الاستشارات', 'التنبيهات', 'غرامات التأخير', 'السجل', 'حقوق النفاذ', 'الصفقات', 'سقف الفصل 50'], back: '→ فضاء أعوان الوكالة', logout: 'تسجيل الخروج',
      soon: ['المؤشرات في المرحلة 4.', '', '', 'حاسبة الغرامات في المرحلة 4.'],
      note: 'أداة مساعدة على القرار: لا تقصي ولا تسند ولا تمضي ولا تدفع. البيانات أمثلة وهمية.',
      ok: 'متصل بقاعدة البيانات', no: 'الخادم غير متصل: أعد تسجيل الدخول', hello: 'مرحبا' },
  };
  let lang = 'fr', page = 0, user = null, checked = false;
  try { if (localStorage.getItem('dalila-lang') === 'ar') lang = 'ar'; } catch (e) {}
  const $ = id => document.getElementById(id);

  function draw() {
    const t = TEXTS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach(node => node.textContent = t[node.dataset.t]);
    // the rights screen only exists for the person in charge
    $('menu').replaceChildren(...t.menu.map((label, i) => {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label, onclick: () => { page = i; draw(); } });
      if (i === page) button.setAttribute('aria-current', 'page');
      if (i === 5) button.hidden = window.marketProfile !== 'responsible';
      return button;
    }));
    $('heading').textContent = t.menu[page];
    $('who').textContent = user ? `${t.hello} ${user.name || ''}` : '';
    $('status').textContent = checked ? (user ? t.ok : t.no) : '';
    $('status').classList.toggle('ok', Boolean(user));
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $('dashboard').hidden = page !== 0;
    $('penalties').hidden = page !== 3;
    if (page === 0 && checked) board.show($('dashboard'), lang, Boolean(user));
    if (page === 3 && checked) board.penalties($('penalties'), lang, Boolean(user));
    $('contracts').hidden = page !== 6;
    $('article50').hidden = page !== 7;
    if (page === 6 && checked) contractsPage.show($('contracts'), lang, Boolean(user));
    if (page === 7 && checked) contractsPage.check($('article50'), lang, Boolean(user));
    $('history').hidden = page !== 4;
    $('rights').hidden = page !== 5;
    if (page === 4 && checked) admin.history($('history'), lang, Boolean(user));
    if (page === 5 && checked) admin.rights($('rights'), lang, Boolean(user));
    $('alerts-page').hidden = page !== 2;
    if (page === 2 && checked) alerts.show($('alerts-page'), lang, Boolean(user));
    $('tenders').hidden = page !== 1;
    if (page === 1 && checked) tenders.show($('tenders'), lang, Boolean(user));
  }
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
    lang = b.dataset.lang;
    try { localStorage.setItem('dalila-lang', lang); } catch (e) {}
    draw();
  });
  draw();
  // the server checks the session; the page lock alone is not security
  dbCall('/market/me').then(me => { user = me; window.marketProfile = me.profile; }).catch(() => {}).finally(() => { checked = true; draw(); });
})();
