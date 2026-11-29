// afi-lang.js — the same small language button on every page, and the translation of the interface.
// AFI_ROWS comes from afi-lang-words.js. Texts that are not in it stay as written.
(() => {
  const CODES = ['en', 'fr', 'ar', 'tn', 'dz', 'ly', 'de', 'tr'];
  const NAMES = { ar: 'العربية', tn: 'تونسي', dz: 'جزائري', ly: 'ليبي', fr: 'Français', en: 'English', de: 'Deutsch', tr: 'Türkçe' };
  const RTL = ['ar', 'tn', 'dz', 'ly'];
  const NUMBER = /\d+(?:[   .,/]\d+)*/g;
  const shape = text => text.replace(/\s+/g, ' ').trim().replace(NUMBER, '#');

  // any English, French or Arabic wording leads to its row: [en, fr, ar, tn, de, tr]
  const index = new Map();
  AFI_ROWS.forEach(row => row.slice(0, 3).forEach(text => { if (text) index.set(shape(text), row); }));
  const column = { en: 0, fr: 1, ar: 2, tn: 3, dz: 3, ly: 3, de: 4, tr: 5 };

  const read = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };
  const page = location.pathname.split('/').pop() || 'accueil.html';
  const embedded = /[?&]embed=/.test(location.search);
  const written = { 'marches.html': 'fr', 'visitor.html': 'fr', 'carte.html': 'fr' };
  let lang = read('afi-lang') || read('dalila-chat-lang') || written[page] || 'en';
  if (!CODES.includes(lang)) lang = 'en';

  const SKIP = 'script,style,svg,textarea,.afi-lang,.msg.me,.g-msg.me,.official,.sheet,[data-no-translate]';
  const originals = new WeakMap();                       // node -> { source, shown }
  function convert(key, current) {
    let memory = originals.get(key);
    if (!memory || memory.shown !== current) memory = { source: current, shown: current };   // the page wrote something new
    const source = memory.source;
    const clean = source.replace(/\s+/g, ' ').trim();
    // keep a leading symbol or arrow ("＋ New project", "← Back")
    const [, lead, body, tail] = clean.match(/^([^\p{L}\p{N}]*)(.*?)([\s:→▶]*)$/u);
    let row = index.get(shape(clean)), before = '', after = '', text = clean;
    if (!row) { row = index.get(shape(body)); before = lead; after = tail; text = body; }
    let result = source;
    if (row && row[column[lang]]) {
      const numbers = text.match(NUMBER) || [];
      let i = 0;
      const translated = row[column[lang]].replace(/#/g, () => numbers[i++] ?? '');
      result = source.match(/^\s*/)[0] + before + translated + after + source.match(/\s*$/)[0];
    }
    originals.set(key, { source, shown: result });
    return result;
  }
  const attributes = new WeakMap();
  function translate(root) {
    if (root.nodeType === 3) {
      if (!root.parentElement || root.parentElement.closest(SKIP) || !root.nodeValue.trim()) return;
      const next = convert(root, root.nodeValue);
      if (next !== root.nodeValue) root.nodeValue = next;
      return;
    }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(translate);
    [root, ...root.querySelectorAll('[placeholder],[title],[aria-label]')].forEach(node => {
      ['placeholder', 'title', 'aria-label'].forEach(name => {
        if (!node.hasAttribute?.(name)) return;
        let keys = attributes.get(node);
        if (!keys) attributes.set(node, keys = {});
        keys[name] = keys[name] || {};
        const current = node.getAttribute(name), next = convert(keys[name], current);
        if (next !== current) node.setAttribute(name, next);
      });
    });
  }

  // pages that already translate part of themselves are told which language to use
  function tellPage() {
    const click = code => document.querySelector(`[data-lang="${code}"]`)?.click();
    const choose = (selector, value) => {
      const select = document.querySelector(selector);
      if (select && select.value !== value && [...select.options].some(o => o.value === value)) {
        select.value = value;
        select.dispatchEvent(new Event('change'));
      }
    };
    if (page === 'visitor.html' || page === 'carte.html') choose('#lang', lang);
    if (page === 'investor.html') choose('.chat-lang', lang);
    if (page === 'accueil.html' || page === '') click(RTL.includes(lang) ? 'ar' : lang === 'fr' ? 'fr' : 'en');
    if (page === 'marches.html') click(RTL.includes(lang) ? 'ar' : 'fr');
  }

  const select = document.createElement('select');
  select.className = 'afi-lang';
  select.setAttribute('aria-label', 'Language / Langue / اللغة');
  CODES.forEach(code => select.add(new Option(NAMES[code], code)));
  select.value = lang;
  function apply() {
    write('afi-lang', lang);
    write('dalila-chat-lang', lang);
    select.value = lang;
    tellPage();
    translate(document.body);
  }
  select.onchange = () => { lang = select.value; apply(); };

  function place() {
    if (embedded) return;
    const hosts = { 'investor.html': 'header.top', 'visitor.html': 'header.top', 'system.html': 'header.title', 'marches.html': 'main > header', 'carte.html': '#bar' };
    const host = hosts[page] && document.querySelector(hosts[page]);
    if (host) host.append(select);
    else { select.classList.add('afi-floating'); select.dataset.page = page; document.body.append(select); }
  }
  const style = document.createElement('style');
  style.textContent = `.afi-lang{width:auto!important;max-width:104px;flex:none;padding:4px 8px!important;border:1px solid #ffffff66!important;border-radius:14px!important;background:#fff!important;color:#17598b!important;font:700 12px Arial,sans-serif!important;cursor:pointer;position:relative;z-index:6}
.afi-floating{position:fixed!important;z-index:30;top:12px;right:150px}
.afi-floating[data-page="accueil.html"]{top:26px;right:420px}.afi-floating[data-page="index.html"]{top:108px;right:18px}
.langs,#lang,.chat-lang,main>header .langs,.language-switch,[role=group][aria-label*="angue"]{display:none!important}`;
  document.head.append(style);

  function start() {
    place();
    // the old three-language buttons stay in the page (hidden) so the page can still be told the language
    document.querySelectorAll('button[data-lang]').forEach(b => { if (b.parentElement) b.parentElement.style.display = 'none'; });
    apply();
    new MutationObserver(changes => {
      for (const change of changes) {
        if (change.type === 'childList') change.addedNodes.forEach(translate);
        else if (change.type === 'characterData') translate(change.target);
        else translate(change.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  }
  if (embedded) addEventListener('storage', e => { if (e.key === 'afi-lang' && CODES.includes(e.newValue)) { lang = e.newValue; translate(document.body); } });
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
