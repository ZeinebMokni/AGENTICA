// Redraws the background as a living landscape. The map pin and Dalila are kept as they are.
(() => {
  const svg = document.querySelector('svg.leaves');
  const NS = 'http://www.w3.org/2000/svg';

  // repeatable pseudo-random numbers, so the landscape looks the same at every visit
  let seed = 7;
  const rand = (min, max) => { seed = (seed * 16807) % 2147483647; return min + (seed / 2147483647) * (max - min); };
  const many = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('');
  const pts = list => list.map(([x, y]) => `${x.toFixed(0)},${y.toFixed(0)}`).join(' ');
  const gx = (i, y) => 800 + i * 95 * (y - 760) / 62;        // lot boundaries, in perspective

  // ---- sky
  const stars = many(90, () => `<circle class="star" cx="${rand(0, 1600).toFixed(0)}" cy="${rand(0, 560).toFixed(0)}" r="${rand(.6, 1.8).toFixed(1)}" style="animation-delay:${rand(0, 4).toFixed(1)}s"/>`);
  const cloud = (x, y, s, time) => `<g class="drift" style="animation-duration:${time}s;animation-delay:-${(x / 1600 * time).toFixed(0)}s">
    <g transform="translate(0,${y}) scale(${s})" class="cloud"><ellipse rx="90" ry="20"/><ellipse cx="-30" cy="-14" rx="42" ry="26"/><ellipse cx="24" cy="-18" rx="50" ry="32"/></g></g>`;
  const birds = `<g class="flock">${[[0, 0], [28, 14], [52, -4], [78, 18]].map(([x, y], i) =>
    `<path class="bird" style="animation-delay:${i * .17}s" d="M${x} ${y}q7 -8 12 0q5 -8 12 0"/>`).join('')}</g>`;
  // outline of Tunisia (simplified, [longitude, latitude]) with the islands of Djerba and Kerkennah
  const place = list => pts(list.map(([lng, lat]) => [1310 + (lng - 7.5) * 42, 262 + (37.35 - lat) * 51]));
  const tunisia = place([[8.62, 36.94], [9.2, 37.23], [9.85, 37.34], [10.2, 37.17], [10.18, 36.93], [10.35, 36.73], [10.52, 36.74], [10.9, 37.04], [11.05, 37.08],
    [11.1, 36.85], [10.78, 36.46], [10.58, 36.37], [10.5, 36.15], [10.65, 35.84], [10.83, 35.76], [11.07, 35.5], [11.15, 35.23], [10.95, 34.95], [10.76, 34.73],
    [10.45, 34.53], [10.07, 34.31], [10.1, 33.9], [10.45, 33.68], [10.72, 33.68], [10.74, 33.52], [11.12, 33.5], [11.17, 33.28], [11.56, 33.17], [11.5, 32.65],
    [11.53, 32.42], [10.9, 32.14], [10.7, 31.97], [10.25, 31.72], [10.12, 31.44], [10.3, 31.0], [10.05, 30.73], [9.55, 30.23], [9.35, 30.9], [9.06, 32.1],
    [8.35, 32.52], [8.1, 33.05], [7.75, 33.22], [7.5, 33.8], [7.75, 34.25], [8.25, 34.65], [8.3, 34.95], [8.45, 35.23], [8.3, 35.65], [8.35, 36.1], [8.2, 36.5], [8.45, 36.72]]);
  const islands = [[[10.74, 33.88], [10.92, 33.9], [11.05, 33.8], [10.92, 33.7], [10.76, 33.74]], [[11.0, 34.65], [11.15, 34.72], [11.3, 34.84], [11.2, 34.7]]]
    .map(shape => `<polygon class="outline" points="${place(shape)}"/>`).join('');

  const sky = `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset=".55" class="s2"/><stop offset="1" class="s3"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" class="g1"/><stop offset="1" class="g2"/></radialGradient>
      <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="h1"/><stop offset="1" class="h2"/></linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="w1"/><stop offset="1" class="w2"/></linearGradient>
    </defs>
    <rect x="-60" y="-40" width="1720" height="900" fill="url(#sky)"/>
    <g data-depth="3"><g class="stars">${stars}</g></g>
    <g data-depth="6"><polygon class="outline" points="${tunisia}"/>${islands}</g>
    <g class="sun" data-depth="8"><circle r="300" fill="url(#glow)"/><circle class="disc" r="44"/></g>
    <g data-depth="10">${cloud(200, 170, 1, 150)}${cloud(900, 300, .7, 190)}${cloud(1300, 90, 1.25, 230)}${birds}</g>`;

  // ---- mountains and haze
  const ridge = (cls, base, peaks) => `<path class="${cls}" d="M-60 830V${base}${peaks}V830Z"/>`;
  const hills = `<g data-depth="12">${ridge('m1', 700, 'C90 650 170 600 240 612S380 720 450 706S590 630 660 642S840 750 920 735S1090 650 1160 662S1320 740 1400 722S1560 630 1660 640')}</g>
    <rect x="-60" y="640" width="1720" height="170" fill="url(#haze)"/>
    <g data-depth="18">${ridge('m2', 752, 'C100 735 200 692 310 700S470 770 570 768S740 705 830 715S1030 785 1130 778S1330 712 1430 722S1580 770 1660 755')}</g>
    <rect x="-60" y="715" width="1720" height="110" fill="url(#haze)"/>`;

  // ---- factories with varied roofs, shadows, windows and smoke
  const windows = (x, y, w) => many(Math.floor((w - 14) / 17), i =>
    `<rect class="win-light" x="${x + 9 + i * 17}" y="${y}" width="8" height="8" rx="1.5" style="animation-delay:-${rand(0, 9).toFixed(1)}s;animation-duration:${rand(5, 11).toFixed(1)}s"/>`);
  const smoke = (x, y) => many(4, i => `<circle class="smoke" cx="${x}" cy="${y}" r="9" style="animation-delay:-${i * 1.7}s"/>`);
  let x = 270, k = 0, buildings = '';
  while (x < 1300) {
    const w = Math.round(rand(62, 128)), h = Math.round(rand(30, 76)), top = 822 - h, kind = k++ % 3;
    const roof = kind === 0 ? `M${x} 822V${top}l${w / 3} -18v18l${w / 3} -18v18l${w / 3} -18V822Z`
      : kind === 1 ? `M${x} 822V${top}Q${x + w / 2} ${top - 26} ${x + w} ${top}V822Z` : `M${x} 822V${top}H${x + w}V822Z`;
    if (k % 3 === 0) buildings += `<rect class="b1" x="${x + w - 18}" y="${top - 56}" width="11" height="62"/>${smoke(x + w - 12, top - 62)}`;
    buildings += `<path class="b${1 + (k % 2)}" d="${roof}"/><rect class="shade" x="${x + w * .68}" y="${top}" width="${w * .32}" height="${h}"/>${windows(x, top + 12, w)}`;
    if (h > 52) buildings += windows(x, top + 30, w);
    x += w + Math.round(rand(10, 46));
  }
  const turbine = (tx, ty, s) => `<g transform="translate(${tx},${ty}) scale(${s})"><path class="steel" d="M-3 0L-1.5 -120H1.5L3 0Z"/>
    <g transform="translate(0,-120)"><g class="rotor">${[0, 120, 240].map(a => `<path class="blade" transform="rotate(${a})" d="M-3 0C-6 -28 -2 -54 0 -62C2 -40 5 -18 3 0Z"/>`).join('')}</g><circle class="blade" r="4"/></g></g>`;
  const industry = `<g data-depth="22">${turbine(330, 800, 1.05)}${turbine(392, 806, .75)}${buildings}</g>`;

  // ---- ground divided into lots; statuses are EXAMPLES
  const rows = [822, 842, 872, 916, 1004];
  const STATUS = [['free', 'Available'], ['held', 'Reserved'], ['sold', 'Sold']];
  let ground = '<rect class="earth" x="-60" y="820" width="1720" height="200"/>', n = 0;
  for (let r = 0; r < 4; r++) {
    for (let i = -12; i < 12; i++) {
      const y0 = rows[r], y1 = rows[r + 1];
      const [cls, label] = STATUS[Math.floor(rand(0, 2.999))];
      ground += `<polygon class="lot ${cls}" points="${pts([[gx(i, y0), y0], [gx(i + 1, y0), y0], [gx(i + 1, y1), y1], [gx(i, y1), y1]])}"><title>Lot ${String.fromCharCode(65 + r)}${++n} · ${label} (example)</title></polygon>`;
    }
  }
  const picked = `<polygon class="picked" points="${pts([[gx(1, 872), 872], [gx(2, 872), 872], [gx(2, 916), 916], [gx(1, 916), 916]])}"/>`;

  // ---- sea, port crane and ship
  const port = `<path class="shore" d="M1330 820C1400 832 1420 850 1478 872S1560 925 1660 935V820Z"/>
    <path fill="url(#sea)" d="M1344 820C1410 830 1432 848 1486 868S1568 916 1660 925V820Z"/>
    ${many(14, () => { const wx = rand(1450, 1580), wy = rand(826, 880); return `<path class="wave-line" d="M${wx.toFixed(0)} ${wy.toFixed(0)}h${rand(10, 24).toFixed(0)}" style="animation-delay:-${rand(0, 4).toFixed(1)}s"/>`; })}
    <g class="ship"><g transform="translate(1500,846)"><path class="hull" d="M-52 0H52L38 18H-40Z"/><rect fill="#E94E1B" x="-30" y="-11" width="18" height="11"/><rect fill="#FFED00" x="-11" y="-11" width="18" height="11"/>
      <rect fill="#008D36" x="8" y="-11" width="18" height="11"/><rect class="blade" x="30" y="-24" width="13" height="24"/></g></g>
    <g class="crane"><path d="M1356 828V690h12v138M1310 702H1440M1362 664l-52 38M1362 664l78 38"/><g class="trolley"><path d="M1420 704v52"/><rect x="1406" y="756" width="28" height="17" fill="#E94E1B" stroke="none"/></g></g>`;

  // ---- road, truck, sign, trees and solar panels
  const road = `<path class="road" d="M780 822H805L1012 1004H838Z"/><path class="lane" d="M793 826L925 1004"/>
    <g class="truck"><rect x="-17" y="-24" width="26" height="22" rx="3" fill="#fff"/><rect x="9" y="-17" width="12" height="15" rx="3" fill="#E94E1B"/>
      <circle cx="-9" r="4.5" fill="#06223a"/><circle cx="13" r="4.5" fill="#06223a"/></g>
    <g class="sign" transform="translate(724,846)"><path d="M-22 0V-18M22 0V-18"/><rect x="-36" y="-42" width="72" height="26" rx="5"/><text y="-24" text-anchor="middle">ZI AFI</text></g>`;
  const olive = (tx, ty, s) => `<g transform="translate(${tx},${ty}) scale(${s})"><path class="trunk" d="M0 0q-3 -10 1 -18"/><g class="sway"><circle class="leaf" cx="-9" cy="-24" r="12"/><circle class="leaf2" cx="7" cy="-28" r="14"/><circle class="leaf" cx="3" cy="-18" r="10"/></g></g>`;
  const palm = (tx, ty, s) => `<g transform="translate(${tx},${ty}) scale(${s})"><path class="trunk" d="M0 0q7 -30 1 -66"/><g class="sway" fill="none">${['q-18 -16 -34 4', 'q-10 -24 -32 -16', 'q4 -26 -8 -34', 'q14 -22 30 -18', 'q22 -14 34 6']
    .map(d => `<path class="frond" d="M1 -66${d}"/>`).join('')}</g></g>`;
  const panels = many(6, i => { const px = 1190 + (i % 3) * 42 + Math.floor(i / 3) * 14, py = 846 + Math.floor(i / 3) * 18; return `<path class="solar" d="M${px} ${py}l8 -13h30l-8 13zM${px + 19} ${py - 13}l-8 13M${px + 4} ${py - 6}h30"/>`; });
  const life = `${olive(330, 868, 1.3)}${olive(372, 852, 1)}${olive(428, 890, 1.5)}${olive(488, 856, 1)}${olive(1300, 906, 1.4)}
    ${palm(560, 858, 1.1)}${palm(592, 846, .8)}${palm(1348, 868, 1.05)}${panels}`;

  const scene = document.createElementNS(NS, 'g');
  scene.setAttribute('class', 'scene');
  scene.innerHTML = sky + hills + industry + ground + port + road + picked + life;
  [...svg.children].filter(node => !node.matches('.pin, .guide')).forEach(node => node.remove());
  svg.prepend(scene);

  // ---- sky mode (automatic by the clock, or chosen) and pause button
  const MODES = [['auto', 'Auto'], ['dawn', 'Dawn'], ['day', 'Day'], ['dusk', 'Evening'], ['night', 'Night']];
  const byClock = hour => hour >= 5 && hour < 8 ? 'dawn' : hour >= 8 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night';
  const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };

  let mode = read('dalila-sky', 'auto');
  const buttons = MODES.map(([key, label]) => h('button', { type: 'button', textContent: label, onclick: () => { mode = key; save('dalila-sky', key); apply(); } }));
  function apply() {
    document.body.dataset.sky = mode === 'auto' ? byClock(new Date().getHours()) : mode;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', MODES[i][0] === mode));
  }
  const pause = h('button', { type: 'button', className: 'pause' });
  function setPaused(paused) {
    document.body.classList.toggle('paused', paused);
    pause.textContent = paused ? '▶ Play' : '❚❚ Pause';
    save('dalila-paused', paused ? '1' : '0');
  }
  pause.onclick = () => setPaused(!document.body.classList.contains('paused'));
  document.body.append(h('div', { className: 'skybar' }, h('div', { role: 'group', ariaLabel: 'Sky mood' }, ...buttons, pause)));
  apply();
  setPaused(read('dalila-paused', '0') === '1');
  setInterval(apply, 60000);

  // ---- depth: layers shift gently with the mouse
  const layers = [...scene.querySelectorAll('[data-depth]')];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  window.addEventListener('mousemove', event => {
    if (frame || calm.matches || document.body.classList.contains('paused')) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const dx = event.clientX / innerWidth - .5, dy = event.clientY / innerHeight - .5;
      layers.forEach(layer => {
        const depth = Number(layer.dataset.depth);
        layer.style.translate = `${(-dx * depth).toFixed(1)}px ${(-dy * depth / 4).toFixed(1)}px`;
      });
    });
  });
})();
