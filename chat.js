// Dalila's chat window. SCRIPTED demonstration: it recognises a few keywords and answers from the example data.
// It is not an AI model, and messages stay in this browser.
(() => {
  const root = document.getElementById('chat');
  const log = h('div', { className: 'messages', role: 'log' });
  log.setAttribute('aria-live', 'polite');
  const chips = h('div', { className: 'quick' });
  const input = h('input', { maxLength: 500, placeholder: 'Write to Dalila…' });
  input.setAttribute('aria-label', 'Your message');
  const send = h('button', { className: 'send', textContent: '➤' });
  send.setAttribute('aria-label', 'Send');
  const form = h('form', {}, input, send);
  const peek = h('button', { type: 'button', className: 'peek' }, h('span', { className: 'figure' }, h('img', { src: 'dalila.png', alt: '' })), h('i', { className: 'emote' }));
  peek.setAttribute('aria-label', 'Say hello to Dalila');
  const mood = h('span', { className: 'mood' });
  const MOODS = { idle: ['', 'Dalila is here'], listening: ['👀', 'Dalila is listening…'], thinking: ['💭', 'Dalila is thinking…'],
    talking: ['💬', 'Dalila is answering'], happy: ['🎉', 'Saved! Great choice'], wave: ['👋', 'Hello!'] };
  let calmDown = null;
  function feel(name, lasting = 0) {
    clearTimeout(calmDown);
    peek.dataset.mood = name;
    peek.querySelector('.emote').textContent = MOODS[name][0];
    mood.textContent = MOODS[name][1];
    if (lasting) calmDown = setTimeout(() => feel('idle'), lasting);
  }
  let clicks = 0;
  peek.onclick = () => {
    const [name, text] = [['wave', 'Hello! 😊'], ['happy', 'Hee hee, that tickles!'], ['talking', 'Ask me about your lots or documents.']][clicks++ % 3];
    feel(name, 2200);
    mood.textContent = text;
  };
  input.addEventListener('input', () => input.value ? feel('listening') : feel('idle'));
  input.addEventListener('blur', () => { if (peek.dataset.mood === 'listening') feel('idle'); });
  feel('wave', 2500);
  let lang = 'en';
  try { const kept = localStorage.getItem('dalila-chat-lang'); if (SHARED[kept]) lang = kept; } catch (e) {}
  const words = () => SHARED[lang];
  const language = h('select', { className: 'chat-lang' }, ...Object.entries(LANG_NAMES).map(([value, textContent]) => h('option', { value, textContent })));
  language.setAttribute('aria-label', 'Dalila’s language');
  language.value = lang;
  language.onchange = () => {
    lang = language.value;
    try { localStorage.setItem('dalila-chat-lang', lang); } catch (e) {}
    shownFor = undefined;
    refresh();
  };

  function serviceSheet(index) {
    const service = SERVICES[index];
    dialog(words().services[index], h('p', { textContent: `Fee: ${service.fee}` }),
      ...service.sheets.map(sheet => h('details', { className: 'sheet-box', open: service.sheets.length === 1 }, h('summary', { textContent: sheet.title }), h('p', { className: 'official', textContent: sheet.text, dir: 'auto' }))),
      h('a', { href: 'https://www.afi.nat.tn/fr/nos-services/', target: '_blank', rel: 'noopener', textContent: 'Official AFI services page ↗' }));
  }

  // useful / not useful, with an optional comment; kept anonymised for the AFI agent
  function opinion(question) {
    const box = h('div', { className: 'opinion' });
    const record = useful => {
      let list = [];
      try { list = JSON.parse(localStorage.getItem('dalila-feedback')) || []; } catch (e) {}
      const entry = { question: scrubText(question), useful, comment: '', date: new Date().toISOString().slice(0, 10) };
      const keep = () => { dbOpinion(question, useful, entry.comment, lang); try { localStorage.setItem('dalila-feedback', JSON.stringify(list.slice(-100))); } catch (e) {} };
      list.push(entry);
      keep();
      const comment = h('input', { maxLength: 300, placeholder: words().comment });
      const send = h('form', {}, comment, h('button', { className: 'ghost small', textContent: words().send }));
      send.onsubmit = event => { event.preventDefault(); entry.comment = scrubText(comment.value.trim()); keep(); box.replaceChildren(words().thanks); };
      box.replaceChildren(words().thanks, send);
    };
    box.append(button(words().useful, () => record(true), 'small ghost'), button(words().useless, () => record(false), 'small ghost'));
    return box;
  }
  const readAloud = text => window.speechSynthesis && sayIn(lang, text, () => feel('idle'), notice => voiceNote.textContent = notice);

  const toggle = h('button', { type: 'button', className: 'chat-toggle', textContent: '💬 Dalila' });
  toggle.onclick = () => root.classList.toggle('open');
  root.append(
    h('header', {}, h('div', { className: 'avatar' }, h('img', { src: 'dalila.png', alt: '' })),
      h('div', {}, h('b', { textContent: 'Dalila' }), h('small', { textContent: 'Scripted demo assistant' })),
      h('span', { className: 'wave', ariaHidden: 'true' }, h('i'), h('i'), h('i'), h('i'), h('i')), language),
    log, h('div', { className: 'stage' }, peek, mood), chips, form);
  document.body.append(toggle);

  let shownFor, visit = null;                    // which project is displayed, and this visit's history entry
  const bubble = (from, text, actions = [], extra = []) => {
    const node = h('div', { className: 'msg ' + from }, h('p', { textContent: text, dir: 'auto' }),
      actions.length ? h('div', { className: 'msg-actions' }, ...actions.map(([label, run]) => button(label, run, 'small ghost'))) : null, ...extra);
    log.append(node);
    log.scrollTop = log.scrollHeight;
    return node;
  };

  const best = p => Object.entries(LOTS).sort((a, b) => fit(b[1], p).length - fit(a[1], p).length).slice(0, 3);
  const plain = text => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  function reply(text, p) {
    const q = plain(text);
    if (/attestation|certificate|mortgage|release|certified|copie|copy|auction|enchere|service|bank|banque|banka|dienst|hizmet|بنك|شهادة|خدمة/.test(q)) {
      const choices = words().services.map((name, i) => [name, () => serviceSheet(i)]);
      if (/bank|banque|banka|بنك|loan|pret|mortgage/.test(q)) choices.unshift(...choices.splice(3, 1));
      return [words().which, choices, 'AFI services'];
    }
    if (/lot|land|terrain|plot|suggest|9at3a|ارض/.test(q)) {
      const found = best(p);
      return [`For “${p.name}”, these example lots suit you best:\n` + found.map(([, l]) => `• ${l.name}: ${number(l.area)} m², ${l.price} DT/m² (${fit(l, p).join(', ') || 'less suited'})`).join('\n'),
        [...found.filter(([id]) => !p.favourites.some(f => f[0] === id)).map(([id, l]) => [`♡ Save ${l.name}`, () => {
          if (!p.favourites.some(f => f[0] === id)) p.favourites.push([id, 'Suggested by Dalila']);
          update();
          feel('happy', 2500);
        }]), ['See favourites', () => go('favourites')]], found.map(f => f[1].name).join(', ')];
    }
    if (/document|paper|file|papier|wra9|وثا/.test(q)) {
      const missing = DOCUMENTS.filter((_, i) => !p.docs.includes(i));
      return [missing.length ? `You still need:\n• ${missing.join('\n• ')}\nPlease check AFI’s official sheet for your zone.` : 'All six documents are ticked. Well done!', [['Open tracking', () => go('tracking')]], 'Documents'];
    }
    if (/status|where|stage|progress|next|suivi|etape/.test(q)) {
      return [`“${p.name}” is at the ${STAGES[p.stage]} step. ${NEXT_ACTION[p.stage] || 'Next: complete your documents and prepare your request.'}`, [['Open tracking', () => go('tracking')]], 'Project progress'];
    }
    if (/price|budget|cost|prix|9adech|soum/.test(q)) {
      const liked = p.favourites.map(([id]) => LOTS[id]);
      return [liked.length ? 'Land price of your favourites (example, to confirm):\n' + liked.map(l => `• ${l.name}: ${number(l.area * l.price)} DT`).join('\n') : 'Save a lot first and I will show its price.',
        [['See favourites', () => go('favourites')]], 'Prices'];
    }
    if (/request|apply|acquisition|demande|buy|مطلب/.test(q)) return ['I can open your pre-filled request. Nothing is sent without your confirmation.', [['Prepare my request', () => go('request')]], 'Acquisition request'];
    if (/^(hi|hello|bonjour|salut|aslema|salam|مرحبا|عسلامة)/.test(q)) return ['Hello! Ask me about lots, documents, progress, prices or your request.', [], null];
    keepUnanswered(text, lang);
    return ['I cannot answer that in this demonstration. An AFI advisor can help: +216 71 124 260.', [], null];
  }

  function ask(text) {
    const p = project();
    if (!p) return bubble('dalila', 'Choose or create a project first, and I will help you with it.');
    p.chat = [...(p.chat || []), ['me', text]].slice(-40);
    bubble('me', text);
    feel('thinking');
    const typing = h('div', { className: 'msg dalila typing' }, h('i'), h('i'), h('i'));
    log.append(typing);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typing.remove();
      const [answer, actions, topic] = reply(text, p);
      dbLog(text, answer, lang, !answer.startsWith('I cannot answer'));
      p.chat = [...p.chat, ['dalila', answer]].slice(-40);
      feel('talking', Math.min(1500 + answer.length * 25, 7000));
      if (project() === p) bubble('dalila', answer, actions, [
        lang !== 'en' && topic !== 'AFI services' ? h('p', { className: 'sub', textContent: 'Demo: this answer is only available in English.' }) : null,
        h('div', { className: 'msg-actions' }, button(words().listen, () => readAloud(answer), 'small ghost')), opinion(text)].filter(Boolean));
      if (voice.on) voice.say(answer);
      if (!visit) {                              // one history entry per visit
        visit = { id: Date.now(), date: new Date().toLocaleDateString('en-GB'), title: text.slice(0, 70), seen: topic || '—', open: '—' };
        p.conversations.unshift(visit);
        update();
      } else {
        if (topic && !visit.seen.includes(topic)) visit.seen = visit.seen === '—' ? topic : `${visit.seen}; ${topic}`;
        save();
      }
    }, 700);
  }

  function refresh() {
    const p = project();
    const id = p ? p.id : null;
    if (id === shownFor) return;
    shownFor = id;
    visit = null;
    voice.stop();
    log.replaceChildren();
    bubble('dalila', lang === 'en' ? (p ? `Hello! We are working on “${p.name}”. What would you like to know?` : 'Hello! Choose a project and I will help you with it.') : words().hello + (p ? ` · ${p.name}` : ''));
    input.placeholder = words().write;
    (p?.chat || []).forEach(([from, text]) => bubble(from, text));
    feel('wave', 2200);
    chips.replaceChildren(...(p ? ['Suggest lots', 'My documents', 'Where am I?', 'Prices', 'Prepare my request'] : []).map(label => button(label, () => ask(label), 'chip-button')));
  }

  // ---------- voice conversation: listen, answer aloud, listen again ----------
  const voiceButton = h('button', { type: 'button', className: 'voice-button', textContent: '🎤 Start voice chat' });
  const soundButton = h('button', { type: 'button', className: 'sound-button', textContent: '🔊' });
  soundButton.setAttribute('aria-label', 'Turn Dalila’s voice off');
  const voiceNote = h('p', { className: 'voice-note' });
  voiceNote.setAttribute('role', 'status');
  form.before(h('div', { className: 'voice-bar' }, voiceButton, soundButton), voiceNote);

  const voice = (() => {
    let recognition = null, consent = false, sound = true, silences = 0;
    const api = { on: false };
    const note = text => voiceNote.textContent = text;

    function listen() {
      if (!api.on) return;
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      let heard = '';
      recognition = new Recognition();
      recognition.lang = VOICE_CODES[lang];
      recognition.onresult = event => heard = event.results[0][0].transcript.trim();
      recognition.onerror = event => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') api.stop('Microphone unavailable. You can keep typing.');
      };
      recognition.onend = () => {
        if (!api.on) return;
        if (heard) { silences = 0; note('You said: “' + heard + '”'); ask(heard.slice(0, 500)); }
        else if (++silences >= 2) api.stop('I did not hear anything, so I stopped listening.');
        else listen();
      };
      note('Listening… speak now.');
      feel('listening');
      try { recognition.start(); } catch (e) { api.stop('Microphone unavailable. You can keep typing.'); }
    }

    // Dalila reads the answer, then listens again (never both at once, to avoid an echo)
    api.say = text => {
      const next = () => { if (api.on) listen(); };
      if (!sound || !window.speechSynthesis) return setTimeout(next, 900);
      const speech = new SpeechSynthesisUtterance(text.replaceAll('•', ',').replaceAll('·', ' '));
      speech.lang = 'en-US';          // the project answers are written in English in this demonstration
      speech.onend = speech.onerror = () => { feel('idle'); next(); };
      note('Dalila is speaking…');
      feel('talking');
      speechSynthesis.cancel();
      speechSynthesis.speak(speech);
    };

    api.stop = (message = '') => {
      const was = api.on;
      api.on = false;
      recognition?.abort();
      if (was) window.speechSynthesis?.cancel();
      voiceButton.textContent = '🎤 Start voice chat';
      voiceButton.classList.remove('live');
      note(message);
      if (was) feel('idle');
    };

    function start() {
      if (!project()) return note('Choose a project first.');
      api.on = true;
      silences = 0;
      voiceButton.textContent = '⏹ Stop voice chat';
      voiceButton.classList.add('live');
      listen();
    }

    voiceButton.onclick = () => {
      if (api.on) return api.stop('Voice chat stopped.');
      if (!project()) return note('Choose a project first.');
      if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) return note('This browser cannot recognise speech. Try Chrome or Edge.');
      if (consent) return start();
      const accept = button('I agree, start talking', () => { consent = true; accept.closest('dialog').close(); start(); });
      dialog('Use your microphone?', h('p', { textContent: 'The browser’s speech recognition may send your voice to its provider to turn it into text. This page does not record or keep the audio. Do not say personal or confidential information.' }), accept);
    };
    soundButton.onclick = () => {
      sound = !sound;
      soundButton.textContent = sound ? '🔊' : '🔇';
      soundButton.setAttribute('aria-label', sound ? 'Turn Dalila’s voice off' : 'Turn Dalila’s voice on');
      if (!sound) window.speechSynthesis?.cancel();
      if (!sound && api.on && voiceNote.textContent === 'Dalila is speaking…') listen();
    };
    window.addEventListener('pagehide', () => api.stop());
    return api;
  })();

  form.onsubmit = event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    ask(text);
  };
  window.focusChat = text => {
    root.classList.add('open');
    if (text) input.value = text;
    input.focus();
  };
  document.addEventListener('investor-draw', refresh);
  document.getElementById('reset').addEventListener('click', () => { shownFor = undefined; refresh(); });
  refresh();
})();
