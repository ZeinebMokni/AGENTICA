// The investor's private office: a warm room, a window onto the industrial zone, and a desk that follows the project.
(() => {
  const svg = document.querySelector('svg.leaves');
  const range = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');

  // ---- soft wall with slim oak slats on both sides
  const wall = `<defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="w1"/><stop offset="1" class="w2"/></linearGradient>
      <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="k1"/><stop offset="1" class="k2"/></linearGradient>
      <linearGradient id="oak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9825c"/><stop offset=".5" stop-color="#c49d74"/><stop offset="1" stop-color="#8e6a49"/></linearGradient>
      <linearGradient id="walnut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a36"/><stop offset="1" stop-color="#33231a"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="lamp"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
      <radialGradient id="vignette" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>
      <radialGradient id="shade"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <clipPath id="pane"><rect x="236" y="190" width="1128" height="560" rx="10"/></clipPath>
    </defs>
    <rect width="1600" height="1000" fill="url(#wall)"/>
    ${range(8, i => `<rect x="${i * 26}" y="0" width="15" height="880" fill="url(#oak)"/><rect x="${1585 - i * 26}" y="0" width="15" height="880" fill="url(#oak)"/>`)}`;

  // ---- panoramic window; the zone outside is slightly out of focus, which rests the eyes
  const view = `<rect x="226" y="180" width="1148" height="580" rx="16" fill="#000" opacity=".16"/>
    <g clip-path="url(#pane)"><g class="outside">
      <rect x="200" y="160" width="1200" height="620" fill="url(#wsky)"/>
      <g class="stars">${range(60, i => `<circle cx="${250 + (i * 197) % 1100}" cy="${205 + (i * 89) % 300}" r="${.8 + (i % 3) / 2}" fill="#fff"/>`)}</g>
      <circle class="orb" cx="1130" cy="345" r="34"/>
      <g class="clouds"><ellipse cx="470" cy="340" rx="110" ry="16"/><ellipse cx="530" cy="326" rx="60" ry="22"/><ellipse cx="900" cy="290" rx="90" ry="12"/></g>
      <path class="hill1" d="M200 610C350 500 480 540 620 570S840 490 980 540S1220 500 1400 560V780H200Z"/>
      <path class="hill2" d="M200 660C360 600 520 640 680 625S960 600 1100 640S1300 610 1400 630V780H200Z"/>
      ${range(13, i => { const x = 252 + i * 86, h = 34 + (i * 29) % 56;
        return `<rect class="plant-block" x="${x}" y="${678 - h}" width="64" height="${h}" rx="2"/>${range(3, k => `<rect class="pane-light" x="${x + 10 + k * 17}" y="${690 - h}" width="8" height="8"/>`)}`; })}
      <rect class="field" x="200" y="678" width="1200" height="100"/>
      ${range(16, i => `<path d="M${800 + (i - 8) * 56} 678L${800 + (i - 8) * 130} 760" stroke="#cfeefa" stroke-opacity=".35" fill="none"/>`)}
    </g><path d="M330 190H520L330 750H236V420Z" fill="url(#beam)"/></g>
    <g class="frame"><rect x="236" y="190" width="1128" height="560" rx="10"/><path d="M612 190V750M988 190V750"/></g>
    <rect x="212" y="750" width="1176" height="14" rx="5" fill="#e9dccb"/>`;

  // ---- walnut desk with a few quiet, well spaced objects
  const shadow = (x, rx) => `<ellipse cx="${x}" cy="893" rx="${rx}" ry="11" fill="url(#shade)"/>`;
  const steam = range(2, i => `<path class="steam" style="animation-delay:${i * 1.6}s" d="M${522 + i * 16} 834q-8 -13 0 -24t0 -24"/>`);
  const desk = `<rect x="-20" y="888" width="1640" height="132" fill="url(#walnut)"/><rect x="-20" y="888" width="1640" height="4" fill="#c79d74"/>
    <circle class="lamp-glow" cx="352" cy="800" r="230" fill="url(#lamp)"/>
    ${shadow(300, 70)}<g fill="none" stroke="#c9a86a" stroke-width="5" stroke-linecap="round"><path d="M300 888V778Q300 742 346 742"/></g>
    <ellipse cx="300" cy="888" rx="42" ry="6" fill="#c9a86a"/><path d="M322 770Q326 732 352 732T382 770Z" fill="#17476b"/><ellipse cx="352" cy="770" rx="30" ry="5" fill="#ffe9bd"/>
    ${shadow(534, 56)}${steam}<path d="M506 842h54v30a16 16 0 0 1-16 16h-22a16 16 0 0 1-16-16Z" fill="#f6f1ea"/><path d="M560 850q20 3 0 24" stroke="#f6f1ea" stroke-width="6" fill="none"/>
    ${shadow(660, 76)}<g transform="rotate(-4 660 878)"><rect x="606" y="870" width="108" height="16" rx="3" fill="#17476b"/><rect x="612" y="866" width="100" height="5" fill="#f6f1ea"/><path d="M622 862l80 -5" stroke="#c9a86a" stroke-width="4" stroke-linecap="round"/></g>
    ${shadow(1030, 92)}<rect x="958" y="796" width="146" height="92" rx="4" fill="#2a1c14"/><rect x="965" y="803" width="132" height="78" fill="#f6f1ea"/>
    <path d="M993 856l46-17 38 19-46 17Z" fill="#04b4e3" opacity=".85"/><circle cx="1038" cy="843" r="6" fill="#e94e1b"/><text class="lot-name" x="1031" y="822" text-anchor="middle">Your lot</text>
    ${shadow(1210, 60)}<g class="leaves-sway">${[-44, -22, 0, 22, 44].map((a, i) => `<path d="M1210 846C1192 820 1192 782 1210 752C1228 782 1228 820 1210 846Z" transform="rotate(${a} 1210 846)" fill="${i % 2 ? '#4f8a66' : '#3a6f52'}"/>`).join('')}</g>
    <path d="M1182 844h56l-7 44h-42Z" fill="#e9dccb"/>
    <g class="project-object"></g>
    <rect width="1600" height="1000" fill="url(#vignette)" pointer-events="none"/>`;

  svg.innerHTML = wall + view + desk;

  // ---- what sits in the middle of the desk depends on the project
  const OBJECTS = {
    'Olive oil': `<path d="M742 884v-62q0-8 10-12v-18h16v18q10 4 10 12v62Z" fill="#7d9b2f"/><rect x="742" y="842" width="36" height="22" fill="#fffbe8"/><path d="M800 878q40-50 82-46" stroke="#6d4f33" stroke-width="4" fill="none"/>${[[815, 856], [836, 842], [860, 836], [828, 866], [852, 852]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="6" fill="#5f8f4a" transform="rotate(-28 ${x} ${y})"/>`).join('')}<circle cx="843" cy="866" r="7" fill="#3d4f22"/><circle cx="866" cy="854" r="7" fill="#3d4f22"/>`,
    'Textile': [['#8a5fb0', 840], ['#e94e1b', 862], ['#04b4e3', 818]].map(([c, y]) => `<rect x="740" y="${y}" width="130" height="22" rx="11" fill="${c}"/><circle cx="870" cy="${y + 11}" r="11" fill="#f3e2bb"/>`).join(''),
    'Fishing': `<path d="M730 850h160l-28 34H758Z" fill="#17598b"/><path d="M806 850v-70" stroke="#6d4f33" stroke-width="5"/><path d="M810 784l54 56h-54Z" fill="#fff"/><path d="M802 792l-44 48h44Z" fill="#ffed00"/>`,
    'Food industry': `<path d="M744 884q-14-64 34-66t34 66Z" fill="#d9a15a"/><path d="M760 838l36 12M758 858l40 12" stroke="#a86f2f" stroke-width="4"/><rect x="826" y="832" width="48" height="52" rx="8" fill="#c8402a"/><rect x="830" y="822" width="40" height="12" fill="#ffed00"/>`,
    'Mechanics': `<g transform="translate(808,840)"><g class="spin">${range(10, i => `<rect x="-7" y="-46" width="14" height="18" transform="rotate(${i * 36})" fill="#b9c4cc"/>`)}<circle r="33" fill="#b9c4cc"/><circle r="12" fill="#6f4527"/></g></g>`,
    'Electronics': `<rect x="750" y="836" width="116" height="48" rx="6" fill="#1f7a4c"/><path d="M762 872h30v-20h40v16h22" stroke="#ffed00" stroke-width="3" fill="none"/><circle class="blink" cx="848" cy="852" r="9" fill="#ffed00"/><rect x="770" y="846" width="24" height="18" fill="#0b2f4d"/>`,
    'Building materials': [[740, 862], [792, 862], [844, 862], [766, 840], [818, 840], [792, 818]].map(([x, y]) => `<rect x="${x}" y="${y}" width="50" height="21" fill="#c2603c" stroke="#8c3f24" stroke-width="2"/>`).join(''),
    'Wood and furniture': [[760, 864], [800, 864], [840, 864], [780, 832], [820, 832]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#a8703c" stroke="#6f4527" stroke-width="4"/><circle cx="${x}" cy="${y}" r="8" fill="#d9a15a"/>`).join(''),
    'Other': `<rect x="756" y="826" width="104" height="58" fill="#d9a15a"/><path d="M756 826l18-16h104l-18 16Z" fill="#ecc084"/><rect x="800" y="826" width="16" height="58" fill="#17598b"/>`,
  };
  function furnish() {
    const p = typeof project === 'function' ? project() : null;
    svg.querySelector('.project-object').innerHTML = OBJECTS[p?.activity] || OBJECTS.Other;
    const lot = p && LOTS[p.lot || p.favourites[0]?.[0]];
    svg.querySelector('.lot-name').textContent = lot ? lot.name : 'Your lot';
  }
  document.addEventListener('investor-draw', furnish);
  furnish();

  // ---- light of day: follows the clock or the visitor's choice
  const MODES = [['auto', 'Auto'], ['dawn', 'Dawn'], ['day', 'Day'], ['dusk', 'Evening'], ['night', 'Night']];
  const byClock = hour => hour >= 5 && hour < 8 ? 'dawn' : hour >= 8 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night';
  let mode = 'auto';
  try { mode = localStorage.getItem('dalila-sky') || 'auto'; } catch (e) {}
  const buttons = MODES.map(([key, textContent]) => h('button', { type: 'button', textContent, onclick: () => {
    mode = key;
    try { localStorage.setItem('dalila-sky', key); } catch (e) {}
    apply();
  } }));
  function apply() {
    document.body.dataset.sky = mode === 'auto' ? byClock(new Date().getHours()) : mode;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', MODES[i][0] === mode));
  }
  const bar = h('div', { className: 'skybar', role: 'group' }, ...buttons);
  bar.setAttribute('aria-label', 'Light outside the window');
  document.body.append(bar);
  apply();
  setInterval(apply, 60000);
})();
