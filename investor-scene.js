// The investor page background: the industrial zone of the reference picture, redrawn as clean vector art,
// so every part can move and every sky mode (including night) is drawn natively. Canvas: 1672 x 941.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  let seed = 11;
  const rand = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');
  const rect = (x, y, w, h, cls, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}" ${extra}/>`;
  const poly = (points, cls, extra = '') => `<polygon points="${points}" class="${cls}" ${extra}/>`;
  const path = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;

  // ---------- sky ----------
  const cloud = (x, y, s, time) => `<g class="drift" style="animation-duration:${time}s;animation-delay:-${(x / 1700 * time).toFixed(0)}s">
    <g transform="translate(0,${y}) scale(${s})" class="cloud">${path('M-95 14C-100 -2 -72 -10 -52 -6C-50 -30 -8 -40 12 -18C30 -32 62 -20 60 0C82 -2 100 6 94 14Z', '')}</g></g>`;
  const tunisia = 'M1496 117L1510 99L1537 85L1560 78L1573 86L1576 103L1590 96L1606 89L1608 101L1592 122L1578 130L1574 148L1594 160L1608 185L1600 200L1583 216L1569 220L1570 236L1590 246L1598 240L1612 250L1627 264L1624 285L1626 300L1605 312L1591 322L1577 334L1570 340L1576 354L1560 374L1546 390L1533 403L1522 360L1517 325L1494 305L1486 288L1470 262L1467 240L1474 222L1495 200L1500 180L1508 163L1503 143Z';
  const sky = `<defs>
      <linearGradient id="zSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sk1"/><stop offset=".55" class="sk2"/><stop offset="1" class="sk3"/></linearGradient>
      <radialGradient id="zGlow"><stop offset="0" class="gl1"/><stop offset="1" class="gl2"/></radialGradient>
      <linearGradient id="zSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="se1"/><stop offset="1" class="se2"/></linearGradient>
      <radialGradient id="zLamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="-60" y="-40" width="1800" height="820" fill="url(#zSky)"/>
    <g data-depth="3"><g class="stars">${many(110, () => `<circle cx="${rand(0, 1672).toFixed(0)}" cy="${rand(0, 560).toFixed(0)}" r="${rand(.6, 1.7).toFixed(1)}" style="animation-delay:-${rand(0, 4).toFixed(1)}s"/>`)}</g></g>
    <g data-depth="6">${path(tunisia, 'outline')}<circle class="outline" cx="1600" cy="237" r="6"/></g>
    <g class="orb" data-depth="8"><circle r="150" fill="url(#zGlow)"/><circle r="41" class="disc"/></g>
    <g data-depth="10">${cloud(100, 72, 1, 190)}${cloud(1098, 108, .95, 230)}${cloud(1190, 180, .55, 260)}
      <g class="flock">${[[0, 0], [24, 11], [47, -5]].map(([x, y], i) => path(`M${x} ${y}q7 -8 12 0q5 -8 12 0`, 'bird', `style="animation-delay:${i * .2}s"`)).join('')}</g></g>`;

  // ---------- mountains ----------
  const hills = `<g data-depth="11">${path('M-60 760V672C40 640 90 612 160 632S300 700 380 690S480 628 560 640S700 712 780 700S900 650 990 668S1110 730 1210 706S1330 640 1420 664S1530 700 1600 672S1700 668 1740 678V760Z', 'hill1')}</g>
    <g data-depth="15">${path('M-60 760V718C60 704 120 680 220 686S360 738 460 726S660 676 760 684S900 738 1010 730S1180 672 1290 690S1440 742 1530 722S1660 700 1740 708V760Z', 'hill2')}</g>
    <g data-depth="18">${path('M-60 760V744C120 724 200 716 310 736S520 748 640 732S820 726 930 748S1160 726 1260 740S1500 758 1740 740V760Z', 'hill3')}</g>`;

  // ---------- ground divided into plots ----------
  const rows = [752, 760, 771, 786, 806, 832, 866, 908, 970];
  const gx = (i, y) => 760 + i * 74 * (y - 702) / 55;
  let ground = rect(-60, 750, 1800, 240, 'ground');
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = -26; i < 26; i++) {
      const a = rows[r], b = rows[r + 1];
      if (Math.max(gx(i + 1, a), gx(i + 1, b)) < -60 || Math.min(gx(i, a), gx(i, b)) > 1740) continue;
      ground += poly(`${gx(i, a)},${a} ${gx(i + 1, a)},${a} ${gx(i + 1, b)},${b} ${gx(i, b)},${b}`, `plot p${Math.floor(rand(1, 4.99))}`);
    }
  }

  // ---------- buildings ----------
  const lights = (x, y, w, h) => many(Math.floor((w - 6) / 11), i => rect(x + 4 + i * 11, y, 7, h, rand(0, 1) < .75 ? 'lamp-win' : 'lamp-win dim',
    `style="animation-delay:-${rand(0, 9).toFixed(1)}s;animation-duration:${rand(6, 12).toFixed(1)}s"`));
  // white building: soft shadow, front, shaded side, ribbon windows
  function building(x, base, w, h, floors = 1) {
    let s = path(`M${x} ${base}h${w}l22 7h-${w}Z`, 'shadow') + rect(x, base - h, w, h, 'wall') + rect(x + w * .76, base - h, w * .24, h, 'wall-side');
    for (let f = 0; f < floors; f++) {
      const y = base - h + 7 + f * ((h - 8) / floors), hh = Math.min(11, (h - 12) / floors * .62);
      s += rect(x + 5, y, w - 10, hh, 'glass') + lights(x + 5, y + 1.5, w - 10, Math.max(2, hh - 3));
    }
    return s + rect(x - 2, base - h - 3, w + 4, 4, 'trim');
  }
  const saw = (x, y, w, teeth, tall, cls) => many(teeth, i => { const t = w / teeth, a = x + i * t; return poly(`${a},${y} ${a + t * .7},${y - tall} ${a + t},${y - tall} ${a + t},${y}`, cls); });
  const chimney = (x, top, w, base) => rect(x, top, w, base - top, 'chimney') + rect(x, top + 5, w, 4, 'trim') + rect(x, top + 14, w, 4, 'trim')
    + many(4, i => `<circle class="smoke" cx="${x + w / 2}" cy="${top - 6}" r="8" style="animation-delay:-${i * 1.8}s"/>`);
  const door = (x, y, w, h) => rect(x, y, w, h, 'door') + many(3, i => rect(x + 3, y + 5 + i * (h - 8) / 3, w - 6, 2, 'door-line'));

  const city =
    building(90, 768, 90, 34) + saw(112, 734, 56, 2, 12, 'roof')
    + building(208, 768, 92, 22) + saw(222, 746, 70, 3, 13, 'roof')
    + building(330, 765, 50, 17) + saw(334, 748, 40, 2, 9, 'roof')
    + chimney(551, 676, 12, 740) + building(405, 780, 122, 40, 2) + saw(432, 740, 94, 3, 16, 'roof') + saw(438, 726, 82, 3, 12, 'wall')
    + building(527, 778, 53, 43, 2) + building(583, 776, 62, 26) + saw(590, 750, 46, 2, 9, 'wall')
    + building(650, 776, 122, 28) + saw(650, 748, 122, 4, 26, 'roof-dark')
    + rect(805, 722, 9, 53, 'chimney') + [820, 854].map(x => rect(x, 728, 30, 47, 'tank') + path(`M${x} 728q15 -9 30 0`, 'tank') + rect(x + 20, 728, 10, 47, 'wall-side')).join('')
    + path('M812 722h74M816 722v8M840 722v8M864 722v8M886 722v8', 'rail')
    + chimney(1070, 680, 11, 752) + chimney(1091, 679, 11, 752)
    + building(938, 800, 122, 66, 2) + path('M942 734v-9h118v9M960 725v9M985 725v9M1010 725v9M1035 725v9', 'rail')
    + building(1016, 806, 96, 50, 2)
    + building(1108, 814, 116, 64, 1) + rect(1112, 758, 76, 46, 'glass') + path('M1128 758v46M1144 758v46M1160 758v46M1176 758v46M1112 781h76', 'mullion')
    + poly('1112,750 1142,722 1224,716 1196,750', 'roof') + poly('1196,750 1224,716 1296,728 1296,750', 'roof-dark')
    + building(1222, 824, 184, 76, 1) + poly('1290,748 1316,740 1398,742 1370,752', 'roof') + rect(1348, 752, 58, 72, 'blue-wall') + poly('1348,752 1378,738 1406,752', 'wall')
    + door(1254, 792, 34, 32) + door(1298, 794, 40, 30) + door(1362, 790, 36, 34)
    + `<g class="forklift"><rect x="1381" y="816" width="22" height="14" rx="3" class="orange"/><path d="M1384 816v-12h12v12M1404 830v-30M1404 828h12" class="rail"/>
        <circle cx="1385" cy="831" r="5" class="tyre"/><circle cx="1400" cy="831" r="5" class="tyre"/><rect x="1406" y="812" width="12" height="14" class="crate"/></g>`;

  const turbine = (x, y, base, length, time) => path(`M${x - 2} ${y}L${x - 4} ${base}h8L${x + 2} ${y}Z`, 'turbine')
    + `<g transform="translate(${x},${y})"><g class="rotor" style="animation-duration:${time}s">${[0, 120, 240]
      .map(a => path(`M-2 0C-6 -${length * .28} -2.5 -${length * .8} 0 -${length}C1.5 -${length * .6} 3.5 -${length * .3} 2.5 0Z`, 'turbine', `transform="rotate(${a})"`)).join('')}</g><circle r="4.5" class="turbine"/></g>`;

  // ---------- sea, ship and port crane ----------
  const sea = '<path d="M1446 757H1740V866C1650 840 1580 842 1530 806S1470 776 1446 757Z" fill="url(#zSea)"/>'
    + path('M1440 757C1470 780 1480 782 1530 810S1650 846 1740 872', 'beach')
    + many(26, () => path(`M${rand(1520, 1655).toFixed(0)} ${rand(766, 822).toFixed(0)}h${rand(8, 24).toFixed(0)}`, 'ripple', `style="animation-delay:-${rand(0, 4).toFixed(1)}s"`));
  const ship = `<g class="ship">${path('M1494 747H1622L1611 762H1507Z', 'hull')}
    ${[['orange', 1517, 735], ['box-y', 1534, 735], ['box-g', 1551, 735], ['orange', 1568, 735], ['box-y', 1523, 741], ['box-g', 1543, 741], ['orange', 1563, 741]]
      .map(([c, x, y]) => rect(x, y, 16, 6, c)).join('')}
    ${rect(1596, 727, 11, 20, 'wall')}${rect(1598, 731, 7, 4, 'lamp-win')}${path('M1493 763h-36M1488 769h-54', 'wake')}</g>`;
  const crane = path('M1420 745V664M1434 745V664M1383 681L1427 659L1470 681M1383 681H1488M1420 678l14 14M1434 692l-14 14M1420 706l14 14M1434 720l-14 14', 'crane')
    + `<g class="hook">${path('M1477 682v14', 'crane thin')}${rect(1470, 696, 14, 12, 'orange')}</g>`;

  // ---------- plants ----------
  const tree = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="6" cy="1" rx="17" ry="4" class="shadow"/>${path('M0 0v-13', 'trunk')}
    <g class="sway"><circle cy="-24" r="14" class="leaf"/><circle cx="-8" cy="-19" r="9" class="leaf"/><circle cx="8" cy="-20" r="9" class="leaf"/><circle cx="-4" cy="-29" r="7" class="leaf-light"/></g></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${path('M0 0Q5 -26 1 -54', 'trunk')}<g class="sway">${['q-14 -14 -28 2', 'q-10 -22 -28 -12', 'q0 -22 -10 -28', 'q12 -20 26 -16', 'q18 -10 28 6', 'q8 -22 16 -26']
    .map(d => path(`M1 -54${d}`, 'frond')).join('')}</g></g>`;
  const bushes = (x, y, w, s) => many(Math.round(w / 16), i => `<ellipse cx="${x + i * 16}" cy="${y + rand(-2, 2)}" rx="${12 * s}" ry="${9 * s}" class="${i % 2 ? 'leaf' : 'leaf-light'}"/>`);

  // ---------- roads, street lamps, solar panels, sign, the glowing lot ----------
  const roads = path('M-60 828L520 789L545 791L-60 842Z', 'road') + path('M430 805L905 776L925 778L448 812Z', 'road')
    + poly('206,771 238,771 1204,941 1262,970 905,970 892,941', 'kerb') + poly('212,771 232,771 1176,941 1332,969 962,969 910,941', 'road')
    + path('M222 771L1130 969', 'lane');
  const lamp = (x, top, base) => path(`M${x} ${base}V${top}q8 -2 12 2`, 'pole') + `<circle cx="${x + 12}" cy="${top + 3}" r="3" class="bulb"/><circle cx="${x + 12}" cy="${top + 5}" r="30" class="halo" fill="url(#zLamp)"/>`;
  const panel = (x, y) => poly(`${x},${y + 12} ${x + 22},${y} ${x + 70},${y - 1} ${x + 48},${y + 12}`, 'solar')
    + path(`M${x + 16} ${y + 12}l22 -12M${x + 32} ${y + 12}l22 -13M${x + 11} ${y + 6}h48`, 'solar-line');
  const panels = [[27, 856], [109, 851], [182, 845], [55, 880], [134, 874], [208, 866]].map(([x, y]) => panel(x, y)).join('');
  const sign = '<g class="sign" transform="translate(618,806)"><path d="M-20 0v-14M20 0v-14"/><rect x="-33" y="-36" width="66" height="23" rx="4"/><text y="-20" text-anchor="middle">ZI AFI</text></g>';
  const lot = poly('823,855 1012,831 1200,854 1015,889', 'lot-glow') + poly('823,855 1012,831 1200,854 1015,889', 'lot');
  const yard = poly('900,806 1016,808 1450,826 1600,862 1440,874 1200,830', 'yard');

  const plants = [[65, 790, 1.15], [312, 765, .55], [390, 764, .65], [912, 795, .95], [1416, 806, 1.55], [1436, 818, 1.1]].map(a => palm(...a)).join('')
    + [[25, 800, .75], [120, 813, 1.25], [630, 782, .55], [645, 782, .5], [958, 808, 1], [1190, 828, 1.25], [1270, 838, 1.05], [1447, 818, .95], [1484, 826, 1.4]].map(a => tree(...a)).join('')
    + bushes(1494, 856, 92, 1.15) + bushes(1076, 918, 118, 1.1) + bushes(768, 851, 40, .9) + tree(1092, 920, .85) + tree(1163, 934, .95);
  const lamps = lamp(443, 779, 839) + lamp(550, 783, 820) + lamp(766, 815, 858) + lamp(1083, 862, 915);

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'zone');
  svg.setAttribute('viewBox', '0 0 1672 941');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = sky + hills + ground + sea + ship + yard
    + `<g data-depth="20">${turbine(121, 612, 752, 57, 7)}${turbine(193, 647, 755, 50, 8.5)}</g>`
    + roads + city + crane + lot + panels + plants + lamps + sign + '<g class="trucks"></g>';
  document.body.prepend(svg);

  // ---------- two trucks, drawn in the road's own perspective ----------
  // (u: 0 = near edge of the road, 1 = far edge; h: height in metres; z: distance)
  const project = (u, h, z) => { const s = 6800 / z; return [150 + s * (4.2 + 1.45 * u), 755.7 + s - s * h * .17]; };
  const shape = (points, fill, extra = '') => `<polygon points="${points.map(p => project(...p).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
  const box = (u1, u2, h1, h2, z1, z2, [top, side, end]) =>
    shape([[u1, h2, z1], [u2, h2, z1], [u2, h2, z2], [u1, h2, z2]], top) + shape([[u1, h1, z1], [u1, h2, z1], [u1, h2, z2], [u1, h1, z2]], side)
    + shape([[u1, h1, z1], [u2, h1, z1], [u2, h2, z1], [u1, h2, z1]], end);
  const onSide = (u, z1, z2, h1, h2, fill) => shape([[u, h1, z1], [u, h2, z1], [u, h2, z2], [u, h1, z2]], fill);
  const wheel = (u, z) => {
    const ring = r => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [u, .55 + Math.sin(a) * r, z + Math.cos(a) * r]; });
    return shape(ring(.56), '#0e1b2b') + shape(ring(.25), '#c3d0da');
  };
  const light = (u, h, z, r, fill, cls = '') => { const [x, y] = project(u, h, z); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 3400 / z).toFixed(1)}" fill="${fill}" class="${cls}"/>`; };

  // a box lorry: d = distance back from its nose
  function lorry(u1, u2, z, front, stripe, cabColour) {
    const at = d => front === 'near' ? z + d : z + 9.4 - d;
    const span = (a, b) => [Math.min(at(a), at(b)), Math.max(at(a), at(b))];
    const cargo = box(u1, u2, 1.15, 3.7, ...span(3, 9.4), ['#ffffff', '#f0f6fb', '#d9e6f0']) + onSide(u1 - .001, ...span(3.1, 9.3), 1.35, 1.75, stripe);
    const cab = box(u1, u2, .75, 2.9, ...span(0, 2.8), [cabColour, cabColour, '#14518f']) + onSide(u1 - .001, ...span(.45, 1.7), 1.75, 2.6, '#0d2c4d');
    const face = front === 'near'
      ? shape([[u1 + .03, 1.8, at(0)], [u2 - .03, 1.8, at(0)], [u2 - .03, 2.65, at(0)], [u1 + .03, 2.65, at(0)]], '#0d2c4d')
        + light(u1 + .05, 1.1, at(0), .12, '#fff3b8') + light(u2 - .05, 1.1, at(0), .12, '#fff3b8') + light(u1 + .06, 1.1, at(0), 1.1, '#fff3a0', 'beam')
      : light(u1 + .04, 1.3, at(9.4), .11, '#ff4a3d') + light(u2 - .04, 1.3, at(9.4), .11, '#ff4a3d');
    const shadow = shape([[u1 - .08, 0, z], [u2 + .02, 0, z], [u2 + .02, 0, z + 9.6], [u1 - .08, 0, z + 9.6]], '#061a30', 'opacity=".3"');
    const wheels = wheel(u1, at(8)) + wheel(u1, at(6.7)) + wheel(u1, at(1.4));
    return front === 'near' ? shadow + cargo + cab + face + wheels : shadow + cab + cargo + face + wheels;
  }
  const group = svg.querySelector('.trucks');
  const NEAR = 30, FAR = 330, SECONDS = 17;
  const smooth = v => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };
  let clock = SECONDS * .55;
  function renderTrucks() {
    const t = clock / SECONDS;
    const opacity = (smooth(t / .1) * smooth((1 - t) / .1)).toFixed(3);
    const coming = FAR + (NEAR - FAR) * t, going = NEAR + (FAR - NEAR) * t;
    const list = [[coming, lorry(.1, .42, coming, 'near', '#ff7a1a', '#1d6fd0')], [going, lorry(.6, .92, going, 'far', '#008d36', '#e94e1b')]];
    group.innerHTML = list.sort((a, b) => b[0] - a[0]).map(([, drawing]) => `<g opacity="${opacity}">${drawing}</g>`).join('');
  }

  // ---------- sky modes and pause, shared with the other pages ----------
  const MODES = [['auto', 'Auto'], ['dawn', 'Dawn'], ['day', 'Day'], ['dusk', 'Evening'], ['night', 'Night']];
  const byClock = hour => hour >= 5 && hour < 8 ? 'dawn' : hour >= 8 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night';
  const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };
  let mode = read('dalila-sky', 'auto');
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const buttons = MODES.map(([key, textContent]) => make('button', { type: 'button', textContent, onclick: () => { mode = key; write('dalila-sky', key); apply(); } }));
  function apply() {
    document.body.dataset.sky = mode === 'auto' ? byClock(new Date().getHours()) : mode;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', MODES[i][0] === mode));
  }
  const pause = make('button', { type: 'button', className: 'pause' });
  function setPaused(paused) {
    document.body.classList.toggle('paused', paused);
    pause.textContent = paused ? '▶ Play' : '❚❚ Pause';
    write('dalila-paused', paused ? '1' : '0');
  }
  pause.onclick = () => setPaused(!document.body.classList.contains('paused'));
  const bar = make('div', { className: 'skybar' });
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Sky mood');
  bar.append(...buttons, pause);
  const gear = make('button', { type: 'button', className: 'gear', textContent: '⚙️', title: 'Scene settings' });
  gear.setAttribute('aria-label', 'Scene settings');
  gear.setAttribute('aria-expanded', 'false');
  gear.onclick = () => gear.setAttribute('aria-expanded', document.body.classList.toggle('show-sky'));
  document.body.append(bar, gear);
  apply();
  setPaused(read('dalila-paused', '0') === '1');
  setInterval(apply, 60000);

  // ---------- movement ----------
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;
  function tick(time) {
    const elapsed = last ? Math.min((time - last) / 1000, .1) : 0;
    if (!last || elapsed >= 1 / 30) {
      last = time;
      if (!calm.matches && !document.body.classList.contains('paused')) { clock = (clock + elapsed) % SECONDS; renderTrucks(); }
    }
    requestAnimationFrame(tick);
  }
  renderTrucks();
  requestAnimationFrame(tick);

  const layers = [...svg.querySelectorAll('[data-depth]')];
  let frame = 0;
  window.addEventListener('mousemove', event => {
    if (frame || calm.matches || document.body.classList.contains('paused')) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const dx = event.clientX / innerWidth - .5, dy = event.clientY / innerHeight - .5;
      layers.forEach(layer => layer.style.translate = `${(-dx * layer.dataset.depth * .8).toFixed(1)}px ${(-dy * layer.dataset.depth / 6).toFixed(1)}px`);
    });
  });
})();
