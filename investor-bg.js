// Living background of the investor page: the supplied picture, with its truck, ship and turbines set in motion.
// All coordinates are those of the picture (1672 x 941).
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const cloud = (y, size, time, delay) => `<g class="b-cloud" style="animation-duration:${time}s;animation-delay:-${delay}s">
    <g transform="translate(0,${y}) scale(${size})"><ellipse rx="70" ry="16"/><ellipse cx="-22" cy="-11" rx="32" ry="20"/><ellipse cx="18" cy="-14" rx="38" ry="24"/></g></g>`;
  const rotor = (x, y, length, time) => `<g transform="translate(${x},${y})"><g class="b-rotor" style="animation-duration:${time}s">
    ${[0, 120, 240].map(angle => `<path transform="rotate(${angle})" d="M-2 0C-6 ${-length * .28} -2.5 ${-length * .8} 0 ${-length}C1.5 ${-length * .62} 3.5 ${-length * .3} 2.5 0Z"/>`).join('')}
    </g><circle r="4.5"/></g>`;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'living-bg');
  svg.setAttribute('viewBox', '0 0 1672 941');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<g class="b-drift">
    <image href="investor_scene.jpg" width="1672" height="941"/>
    <circle class="b-sun" cx="1367" cy="84" r="62"/>
    <g class="b-clouds">${cloud(170, .8, 95, 20)}${cloud(290, 1.15, 130, 80)}${cloud(420, .6, 110, 55)}</g>
    <g class="b-birds">${[[0, 0], [26, 12], [50, -5]].map(([x, y], i) => `<path style="animation-delay:${i * .2}s" d="M${x} ${y}q7 -8 12 0q5 -8 12 0"/>`).join('')}</g>
    <g class="b-turbines">${rotor(120.5, 613, 56, 7)}${rotor(193, 646, 50, 8.5)}</g>
    <g class="b-ship"><image href="ship.png" x="1492" y="725" width="134" height="40"/><path d="M1494 763h-34M1488 768h-52"/></g>
    <polygon class="b-lot" points="824,855 1012,831 1200,854 1015,889"/>
    <image class="b-truck" href="truck.png" width="91" height="66"/>
  </g>`;
  document.body.prepend(svg);

  // ---- the truck drives along the road's perspective line: small when far, bigger as it comes closer
  const truck = svg.querySelector('.b-truck');
  const VANISH = { x: 170, y: 756.5 }, HOME = { x: 683.5, y: 846 };   // where it stood in the picture (scale 1)
  const FAR = 0.2, NEAR = 1.9, SECONDS = 14;
  function place(progress) {
    const k = 1 / (1 / FAR + (1 / NEAR - 1 / FAR) * progress);          // steady speed in depth
    const x = VANISH.x + (HOME.x - VANISH.x) * k, y = VANISH.y + (HOME.y - VANISH.y) * k;
    truck.setAttribute('transform', `translate(${x} ${y}) scale(${k}) translate(-45.5 -33)`);
    truck.style.opacity = Math.min(1, progress / .08, (1 - progress) / .06);
  }
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const START = (1 / 1 - 1 / FAR) / (1 / NEAR - 1 / FAR);              // begin where the picture showed it
  let progress = START, last = 0;
  function tick(time) {
    const elapsed = Math.min((time - last) / 1000 || 0, .1);
    last = time;
    if (!calm.matches) {
      progress = (progress + elapsed / SECONDS) % 1;
      place(progress);
    }
    requestAnimationFrame(tick);
  }
  place(START);
  requestAnimationFrame(tick);
})();
