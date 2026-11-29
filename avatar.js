// Brings Dalila's picture to life in the chat: she hides, blinks, talks, follows the cursor and fidgets.
// The eyelids and mouth are small shapes drawn exactly over her face (picture coordinates, 651 x 868).
(() => {
  const peek = document.querySelector('.peek');
  const figure = peek.querySelector('.figure');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const random = (min, max) => min + Math.random() * (max - min);

  const lid = (x, y, rx, ry) => `<g class="lid"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f0ae8b"/>
    <path d="M${x - rx} ${y + 1}Q${x} ${y + ry + 2} ${x + rx} ${y + 1}" fill="none" stroke="#2c170f" stroke-width="2" stroke-linecap="round"/></g>`;
  figure.innerHTML = `<svg viewBox="176 -8 260 270" aria-hidden="true">
    <image href="dalila.png" width="651" height="868"/>
    ${lid(279, 101.5, 12.5, 8)}${lid(326, 99.5, 11, 7.5)}
    <g class="mouth"><ellipse cx="304.5" cy="138.5" rx="10" ry="5" fill="#5a1f1c"/><ellipse cx="304.5" cy="141.2" rx="6" ry="1.9" fill="#d4655c"/></g>
  </svg>`;

  // blinking, sometimes twice, like people do
  function blink() {
    peek.classList.add('blink');
    setTimeout(() => peek.classList.remove('blink'), 140);
    if (Math.random() < .25) setTimeout(() => { peek.classList.add('blink'); setTimeout(() => peek.classList.remove('blink'), 120); }, 280);
    setTimeout(blink, random(2200, 5200));
  }
  setTimeout(blink, 1500);

  // lips move while she is talking, with uneven openings and short pauses
  setInterval(() => {
    const talking = peek.dataset.mood === 'talking' && !calm.matches;
    peek.style.setProperty('--mouth', talking ? (Math.random() < .2 ? 0 : random(.35, 1)).toFixed(2) : 0);
  }, 115);

  // she turns gently towards the cursor
  let frame = 0;
  window.addEventListener('pointermove', event => {
    if (frame || calm.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = peek.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (event.clientX - box.x - box.width / 2) / 500));
      const dy = Math.max(-1, Math.min(1, (event.clientY - box.y) / 400));
      peek.style.setProperty('--look-x', (dx * 4).toFixed(1) + 'px');
      peek.style.setProperty('--look-turn', (dx * 4).toFixed(1) + 'deg');
      peek.style.setProperty('--look-y', (dy * 2).toFixed(1) + 'px');
    });
  });

  // small unprompted gestures while she waits, so she never looks frozen
  const GESTURES = ['tilt-left', 'tilt-right', 'nod', 'glance'];
  function fidget() {
    if (!calm.matches && (!peek.dataset.mood || peek.dataset.mood === 'idle')) {
      const gesture = GESTURES[Math.floor(Math.random() * GESTURES.length)];
      peek.classList.add(gesture);
      setTimeout(() => peek.classList.remove(gesture), 1300);
    }
    setTimeout(fidget, random(4000, 8000));
  }
  setTimeout(fidget, 3500);

  // hovering makes her pop up to look at you
  peek.addEventListener('pointerenter', () => peek.classList.add('curious'));
  peek.addEventListener('pointerleave', () => peek.classList.remove('curious'));
})();
