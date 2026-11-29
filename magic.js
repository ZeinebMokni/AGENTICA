// Dalila's magic hand: greeting, orbiting languages, project question, a factory built on her palm.
(() => {
  const picture = document.querySelector('img.dalila');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ACTIVITIES = [
    { icon: '🫒', name: 'olive', color: '#6f9a3d' },
    { icon: '🍞', name: 'food', color: '#c8902a' },
    { icon: '🧵', name: 'textile', color: '#8a5fb0' },
    { icon: '🐟', name: 'fishing', color: '#0a8fc4' },
    { icon: '⚙️', name: 'mechanics', color: '#d2682a' },
    { icon: '💡', name: 'electronics', color: '#0a6fa9' },
    { icon: '🧱', name: 'materials', color: '#b5482f' },
    { icon: '🪵', name: 'wood', color: '#8a6038' },
    { icon: '✨', name: 'other', color: '#17598b' },
  ];
  const HELLOS = [['عسلامة', 'rtl'], ['مرحبا', 'rtl'], ['Bienvenue', 'ltr'], ['Welcome', 'ltr'], ['Willkommen', 'ltr'], ['Merhaba', 'ltr']];

  // Dalila and everything around her share one box, so positions follow her size
  const box = h('div', { className: 'magic' });
  picture.before(box);
  const words = HELLOS.map(([textContent, dir]) => h('span', { className: 'hello-word', textContent, dir }));
  const orbit = h('div', { className: 'orbit', ariaHidden: 'true' }, ...words);
  const bubble = h('div', { className: 'say' });
  bubble.setAttribute('aria-live', 'polite');
  const palm = h('div', { className: 'palm' });
  const control = h('button', { type: 'button', className: 'skip' });
  box.append(picture, orbit, bubble, palm);
  let redraw = () => {};            // redraws the current step in a new language

  let timers = [];
  const later = (delay, action) => timers.push(setTimeout(action, delay));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  function say(text, extra = null) {
    bubble.replaceChildren(h('p', { textContent: text }), ...(extra ? [extra] : []), control);
    bubble.classList.remove('pop');
    void bubble.offsetWidth;                                 // restart the little animation
    bubble.classList.add('pop');
  }

  function greet() {
    stop();
    palm.replaceChildren();
    redraw = greet;
    control.textContent = t('skip');
    say(t('hello'));
    orbit.classList.add('on');
    control.onclick = ask;
    later(calm ? 1500 : 4500, ask);
  }

  function ask() {
    stop();
    orbit.classList.remove('on');
    redraw = ask;
    control.textContent = t('replay');
    control.onclick = greet;
    say(t('question'));
    palm.replaceChildren(h('div', { className: 'choices' }, ...ACTIVITIES.map((activity, i) => {
      const other = activity.name === 'other';
      const button = h('button', { type: 'button', className: other ? 'add-other' : '', onclick: () => other ? describe(activity) : build(activity) },
        h('span', { textContent: other ? '➕' : activity.icon }), activity.label || t(activity.name));
      button.style.animationDelay = `${i * .07}s`;
      return button;
    })));
  }

  // "Other": the visitor writes their own activity (shown as plain text only, never saved or sent)
  function describe(activity) {
    redraw = () => describe(activity);
    const input = h('input', { required: true, maxLength: 40, placeholder: t('otherHint') });
    input.setAttribute('aria-label', t('otherHint'));
    const form = h('form', { className: 'other' }, input, h('button', { textContent: t('ok') }));
    form.onsubmit = event => {
      event.preventDefault();
      const label = input.value.trim();
      if (!label) return;
      let added = ACTIVITIES.find(a => a.label && a.label.toLowerCase() === label.toLowerCase());
      if (!added) {
        added = { icon: '✨', name: 'custom', color: activity.color, label };
        if (ACTIVITIES.filter(a => a.label).length === 3) ACTIVITIES.splice(ACTIVITIES.findIndex(a => a.label), 1);  // keep three at most
        ACTIVITIES.splice(ACTIVITIES.length - 1, 0, added);
      }
      build(added);
    };
    say(t('otherHint'), form);
    palm.replaceChildren();
    input.focus();
  }

  // a small factory that grows piece by piece
  function factory({ color, icon: sign }) {
    const part = (delay, markup, kind = 'rise') => `<g class="${kind}" style="animation-delay:${delay}s">${markup}</g>`;
    const lights = [34, 58, 118, 142].map((x, i) =>
      part(1.9 + i * .18, `<rect x="${x}" y="104" width="16" height="14" rx="2" fill="#ffed00"/>`, 'glow-in')).join('');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 200 180');
    svg.setAttribute('class', 'factory');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =                                          // fixed drawing, no user text
      part(0, '<path d="M100 142L188 158L100 176L12 158Z" fill="#04b4e3" stroke="#fff" stroke-width="2.5"/>', 'fade')
      + part(.35, '<rect x="146" y="40" width="18" height="60" fill="#dbe6ee"/><rect x="146" y="48" width="18" height="8" fill="#e94e1b"/>')
      + part(.7, `<rect x="24" y="90" width="152" height="66" fill="#fff"/><rect x="24" y="146" width="152" height="10" fill="${color}"/>`)
      + part(1.2, `<path d="M24 92V68L62 90V68L100 90V68L138 90V68L176 90V92Z" fill="${color}"/>`, 'drop')
      + part(1.6, `<rect x="87" y="122" width="26" height="34" rx="2" fill="#17598b"/>`)
      + lights
      + [0, 1, 2].map(i => `<circle class="puff" cx="155" cy="34" r="7" fill="#fff" style="animation-delay:${2.2 + i * .7}s"/>`).join('')
      + part(2.5, `<circle cx="100" cy="44" r="22" fill="#fff"/><text x="100" y="53" text-anchor="middle" font-size="26">${sign}</text>`, 'drop');
    return svg;
  }

  // the factory is built on her palm, then the visitor space opens
  function build(activity) {
    // the visitor page reads this to greet the person about their project (kept in this tab only)
    try { sessionStorage.setItem('afi-project', JSON.stringify({ key: activity.name, label: activity.label || '' })); } catch (e) {}
    palm.replaceChildren(factory(activity));
    control.textContent = t('replay');
    say(t('building'), h('small', { textContent: activity.label || t(activity.name), dir: 'auto' }));
    redraw = () => {};
    later(calm ? 300 : 2800, () => location.href = 'visitor.html');
  }
  // coming back with the browser's Back button shows the project question again
  addEventListener('pageshow', event => { if (event.persisted) ask(); });

  // the greetings circle around her, passing behind and in front
  let angle = 0, last = 0;
  function spin(time) {
    const elapsed = Math.min((time - last) / 1000 || 0, .1);
    last = time;
    if (!document.body.classList.contains('paused') && !calm) angle += elapsed * .75;
    words.forEach((word, i) => {
      const a = angle + i / words.length * Math.PI * 2, front = (Math.sin(a) + 1) / 2;
      word.style.left = `${46 + Math.cos(a) * 50}%`;
      word.style.top = `${34 + Math.sin(a) * 11}%`;
      word.style.scale = (.75 + front * .35).toFixed(2);
      word.style.opacity = (.45 + front * .55).toFixed(2);
      word.style.zIndex = Math.sin(a) > 0 ? 3 : 0;
    });
    requestAnimationFrame(spin);
  }

  try { sessionStorage.removeItem('afi-project'); } catch (e) {}       // a new visit starts without a project
  requestAnimationFrame(spin);
  document.addEventListener('dalila-language', () => redraw());
  greet();
})();
