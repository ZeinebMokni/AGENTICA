// The visitor's Dalila panel: same look and behaviour as the investor chat (same classes, same avatar.js).
// Nothing is remembered: conversation memory belongs to the signed-in promoter.
(() => {
  const WORDS = {
    fr: { label: 'Assistante de démonstration', start: '🎤 Discussion vocale', stop: '⏹ Arrêter', listening: 'Je vous écoute… parlez.', speaking: 'Dalila répond…', silent: 'Je n’ai rien entendu : j’ai arrêté.',
      soundOn: 'Couper la voix de Dalila', soundOff: 'Activer la voix de Dalila', send: 'Envoyer', write: 'Écrivez à Dalila…',
      moods: { idle: 'Dalila est là', listening: 'Dalila vous écoute…', thinking: 'Dalila réfléchit…', talking: 'Dalila répond', wave: 'Bonjour !', happy: 'Merci !' } },
    en: { label: 'Demo assistant', start: '🎤 Start voice chat', stop: '⏹ Stop voice chat', listening: 'Listening… speak now.', speaking: 'Dalila is answering…', silent: 'I heard nothing, so I stopped.',
      soundOn: 'Turn Dalila’s voice off', soundOff: 'Turn Dalila’s voice on', send: 'Send', write: 'Write to Dalila…',
      moods: { idle: 'Dalila is here', listening: 'Dalila is listening…', thinking: 'Dalila is thinking…', talking: 'Dalila is answering', wave: 'Hello!', happy: 'Thank you!' } },
    ar: { label: 'مساعدة تجريبية', start: '🎤 محادثة صوتية', stop: '⏹ إيقاف', listening: 'أنا أستمع… تكلم.', speaking: 'دليلة تجيب…', silent: 'لم أسمع شيئا فتوقفت.',
      soundOn: 'إيقاف صوت دليلة', soundOff: 'تفعيل صوت دليلة', send: 'إرسال', write: 'اكتب لدليلة…',
      moods: { idle: 'دليلة هنا', listening: 'دليلة تستمع…', thinking: 'دليلة تفكر…', talking: 'دليلة تجيب', wave: 'مرحبا!', happy: 'شكرا!' } },
  };
  Object.assign(WORDS, MORE_WORDS);
  const w = () => WORDS[lang];
  const root = document.getElementById('chat');

  // ---------- same structure as the investor chat ----------
  const small = h('small');
  const log = h('div', { className: 'messages', role: 'log' });
  log.setAttribute('aria-live', 'polite');
  const peek = h('button', { type: 'button', className: 'peek' }, h('span', { className: 'figure' }, h('img', { src: 'dalila.png', alt: '' })), h('i', { className: 'emote' }));
  peek.setAttribute('aria-label', 'Dalila');
  const mood = h('span', { className: 'mood' });
  const chips = h('div', { className: 'quick' });
  const voiceButton = h('button', { type: 'button', className: 'voice-button' });
  const soundButton = h('button', { type: 'button', className: 'sound-button', textContent: '🔊' });
  const voiceNote = h('p', { className: 'voice-note' });
  voiceNote.setAttribute('role', 'status');
  const input = h('input', { maxLength: 500 });
  const send = h('button', { className: 'send', textContent: '➤' });
  const form = h('form', {}, input, send);
  root.append(
    h('header', {}, h('div', { className: 'avatar' }, h('img', { src: 'dalila.png', alt: '' })), h('div', {}, h('b', { textContent: 'Dalila' }), small),
      h('span', { className: 'wave', ariaHidden: 'true' }, h('i'), h('i'), h('i'), h('i'), h('i'))),
    log, h('div', { className: 'stage' }, peek, mood), chips, h('div', { className: 'voice-bar' }, voiceButton, soundButton), voiceNote, form);
  const toggle = h('button', { type: 'button', className: 'chat-toggle', textContent: '💬 Dalila', onclick: () => root.classList.toggle('open') });
  document.body.append(toggle);

  const EMOTES = { idle: '', listening: '👀', thinking: '💭', talking: '💬', wave: '👋', happy: '🎉' };
  let calmDown = null;
  function feel(name, lasting = 0) {
    clearTimeout(calmDown);
    peek.dataset.mood = name;
    peek.querySelector('.emote').textContent = EMOTES[name];
    mood.textContent = w().moods[name];
    if (lasting) calmDown = setTimeout(() => feel('idle'), lasting);
  }

  // ---------- voice: consent first, listen, answer aloud, listen again ----------
  let on = false, sound = true, consent = false, recognition = null, silences = 0;
  function stopVoice(message = '') {
    on = false;
    recognition?.abort();
    window.speechSynthesis?.cancel();
    voiceButton.textContent = w().start;
    voiceButton.classList.remove('live');
    voiceNote.textContent = message;
    feel('idle');
  }
  function speak(text, then = null) {
    if (!sound || !window.speechSynthesis) return then && setTimeout(then, 900);
    feel('talking');
    sayIn(lang, text, () => { feel('idle'); then?.(); }, notice => voiceNote.textContent = notice);
  }
  function listen() {
    if (!on) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let heard = '';
    recognition = new Recognition();
    recognition.lang = VOICE_CODES[lang];
    recognition.onresult = event => heard = event.results[0][0].transcript.trim().slice(0, 500);
    recognition.onerror = event => { if (event.error !== 'no-speech' && event.error !== 'aborted') stopVoice(t('micError')); };
    recognition.onend = () => {
      if (!on) return;
      if (heard) { silences = 0; voiceNote.textContent = t('heard') + heard; ask(heard); }
      else if (++silences >= 2) stopVoice(w().silent);
      else listen();
    };
    voiceNote.textContent = w().listening;
    feel('listening');
    try { recognition.start(); } catch (e) { stopVoice(t('micError')); }
  }
  function startVoice() {
    on = true;
    silences = 0;
    voiceButton.textContent = w().stop;
    voiceButton.classList.add('live');
    window.speechSynthesis?.cancel();
    listen();
  }
  voiceButton.onclick = () => {
    if (on) return stopVoice();
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) return voiceNote.textContent = t('noVoice');
    if (consent) return startVoice();
    const box = dialog(t('consentTitle'), h('p', { textContent: t('consent') }), button(t('agree'), () => { consent = true; box.close(); startVoice(); }, 'solid'));
  };
  soundButton.onclick = () => {
    sound = !sound;
    soundButton.textContent = sound ? '🔊' : '🔇';
    soundButton.setAttribute('aria-label', sound ? w().soundOn : w().soundOff);
    if (!sound) window.speechSynthesis?.cancel();
  };

  // ---------- messages ----------
  function bubble(from, text, extra = []) {
    const node = h('div', { className: 'msg ' + from }, h('p', { textContent: text, dir: 'auto' }), ...extra);
    log.append(node);
    log.scrollTop = log.scrollHeight;
    return node;
  }
  function ask(question) {
    bubble('me', question);
    feel('thinking');
    const typing = h('div', { className: 'msg dalila typing' }, h('i'), h('i'), h('i'));
    log.append(typing);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typing.remove();
      const reply = answer(question);
      dbLog(question, reply.text, lang, !reply.text.startsWith(t('unknown')));
      bubble('dalila', reply.text, [
        reply.source ? note(reply.source) : null,
        reply.original && t('original') ? note(t('original')) : null,
        h('div', { className: 'msg-actions' }, ...(reply.choices || []).map(([label, run]) => button(label, run, 'small ghost')),
          button(t('listen'), () => { const was = sound; sound = true; speak(reply.text); sound = was; }, 'small ghost')),
        opinion(question),
      ].filter(Boolean));
      if (on) { voiceNote.textContent = w().speaking; speak(reply.text, () => { if (on) listen(); }); }
      else feel('talking', Math.min(1500 + reply.text.length * 20, 6000));
    }, 600);
  }
  form.onsubmit = event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    ask(text);
  };
  input.addEventListener('input', () => input.value ? feel('listening') : feel('idle'));
  peek.onclick = () => feel('wave', 1800);

  // the project chosen on the welcome page
  const NAMES = {
    fr: { olive: 'Huile d’olive', food: 'Agroalimentaire', textile: 'Textile', fishing: 'Pêche', mechanics: 'Mécanique', electronics: 'Électronique', materials: 'Matériaux de construction', wood: 'Bois et ameublement' },
    en: { olive: 'Olive oil', food: 'Food industry', textile: 'Textile', fishing: 'Fishing', mechanics: 'Mechanics', electronics: 'Electronics', materials: 'Building materials', wood: 'Wood and furniture' },
    ar: { olive: 'زيت الزيتون', food: 'الصناعات الغذائية', textile: 'النسيج', fishing: 'الصيد البحري', mechanics: 'الميكانيك', electronics: 'الإلكترونيك', materials: 'مواد البناء', wood: 'الخشب والأثاث' },
    de: { olive: 'Olivenöl', food: 'Lebensmittel', textile: 'Textil', fishing: 'Fischerei', mechanics: 'Mechanik', electronics: 'Elektronik', materials: 'Baustoffe', wood: 'Holz und Möbel' },
    tr: { olive: 'Zeytinyağı', food: 'Gıda sanayi', textile: 'Tekstil', fishing: 'Balıkçılık', mechanics: 'Makine', electronics: 'Elektronik', materials: 'Yapı malzemeleri', wood: 'Ahşap ve mobilya' },
  };
  NAMES.tn = NAMES.dz = NAMES.ly = NAMES.ar;
  const ABOUT = {
    fr: p => `Vous avez choisi le projet : ${p}. Voulez-vous chercher un lot et préparer l’étude de ce projet ?`,
    en: p => `You chose the project: ${p}. Would you like to find a lot and prepare the study of this project?`,
    ar: p => `اخترت مشروع: ${p}. هل تريد البحث عن مقسم وإعداد دراسة المشروع؟`,
    tn: p => `اخترت مشروع: ${p}. تحب تلوج على مقسم وتحضر دراسة المشروع؟`,
    de: p => `Sie haben das Projekt gewählt: ${p}. Möchten Sie ein Grundstück suchen und die Studie vorbereiten?`,
    tr: p => `Seçtiğiniz proje: ${p}. Arsa arayıp proje etüdü hazırlamak ister misiniz?`,
  };
  ABOUT.dz = ABOUT.ly = ABOUT.tn;
  const ANSWERS = {
    fr: ['Oui', 'Non', 'D’accord. Posez-moi votre question quand vous voulez.'],
    en: ['Yes', 'No', 'All right. Ask me your question whenever you like.'],
    ar: ['نعم', 'لا', 'حسنا. اطرح سؤالك متى شئت.'],
    tn: ['إيه', 'لا', 'باهي. اسألني وقت اللي تحب.'],
    de: ['Ja', 'Nein', 'In Ordnung. Fragen Sie mich jederzeit.'],
    tr: ['Evet', 'Hayır', 'Tamam. İstediğiniz zaman sorun.'],
  };
  ANSWERS.dz = ANSWERS.ly = ANSWERS.tn;
  function projectGreeting() {
    let project = null;
    try { project = JSON.parse(sessionStorage.getItem('afi-project')); } catch (e) {}
    if (!project || EMBED) return;
    const title = project.label || NAMES[lang][project.key];
    if (!title) return;
    bubble('me', title);
    const [yes, no, later] = ANSWERS[lang];
    // yes: the study starts with the project filled in; its result also lists the lots that suit it
    const actions = h('div', { className: 'msg-actions' },
      button(yes, () => { actions.remove(); bubble('me', yes); answers[0] = title; go(1); }, 'small ghost'),
      button(no, () => { actions.remove(); bubble('me', no); bubble('dalila', later); }, 'small ghost'));
    bubble('dalila', ABOUT[lang](title), [actions]);
    root.classList.add('open');
  }

  // (re)write every label in the chosen language and start a fresh conversation
  function reset() {
    stopVoice();
    root.dir = isRtl(lang) ? 'rtl' : 'ltr';
    small.textContent = w().label;
    input.placeholder = w().write;
    input.setAttribute('aria-label', w().write);
    send.setAttribute('aria-label', w().send);
    soundButton.setAttribute('aria-label', sound ? w().soundOn : w().soundOff);
    log.replaceChildren();
    bubble('dalila', t('hello'));
    projectGreeting();
    chips.replaceChildren(...t('quick').map((label, i) => button(label, () => go([0, 2, 1][i]), 'chip-button')));
    feel('wave', 2200);
  }
  document.addEventListener('visitor-language', reset);
  window.addEventListener('pagehide', () => stopVoice());
  reset();

  // ═══════════════════════════════════════════════════
  // AI ↔ MAP BRIDGE  — send zone highlights to parent map
  // When running inside carte.html as an iframe, Dalila
  // posts messages to highlight matching zones on the map.
  // ═══════════════════════════════════════════════════
  function notifyMap(type, payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type, ...payload }, '*');
      }
    } catch(e) {}
  }

  // Intercept zone mentions in answers — patch the existing ask() function
  const _origAsk = ask;
  window._mapBridgeAsk = function(question) {
    _origAsk(question);
    // After a short delay (let answer() run), scan for zone matches
    setTimeout(() => {
      if (!window.ZONES) return;
      const q = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const matched = [];

      // Check if the question mentions region or zone names
      ZONES.forEach(z => {
        const name = z.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const region = (z.region || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (q.includes(name) || (region.length > 3 && q.includes(region))) {
          matched.push(z.name);
        }
      });

      if (matched.length > 0 && matched.length <= 15) {
        notifyMap('highlight-zones', { names: matched });
      }

      // Price / budget filter bridge
      const budgetMatch = question.match(/(\d+)\s*(?:dt|dinar|dinars|dT\/m|dtm|\/m²|dtm2)/i);
      const regionMatch = ZONES.find(z => {
        const r = (z.region || '').toLowerCase();
        return r.length > 3 && q.includes(r.normalize('NFD').replace(/[\u0300-\u036f]/g,''));
      });
      if (budgetMatch || regionMatch) {
        notifyMap('apply-filter', {
          maxPrice: budgetMatch ? parseFloat(budgetMatch[1]) : undefined,
          region: regionMatch ? regionMatch.region : undefined,
        });
      }
    }, 700);
  };

  // Override form submit to use bridge-aware ask
  const origSubmit = form.onsubmit;
  form.onsubmit = event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    window._mapBridgeAsk(text);
  };
})();
