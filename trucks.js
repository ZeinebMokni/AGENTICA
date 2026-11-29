// Two semi-trailers driving on the road, drawn in the same perspective as the road itself.
// A point is (u: 0 = left edge of the road, 1 = right edge; h: height in metres; z: distance in metres).
(() => {
  const scene = document.querySelector('svg.leaves .scene');
  scene.querySelector('.truck')?.remove();                 // the old small side-view truck
  const NS = 'http://www.w3.org/2000/svg';

  const project = (u, h, z) => {
    const s = 6800 / z;                                    // screen distance below the road's horizon
    return [770 + s * (0.319 + 0.818 * u), 791 + s - s * h / 8.5];
  };
  const shape = (points, fill, extra = '') =>
    `<polygon points="${points.map(p => project(...p).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
  // a box seen from the camera: top, left side and nearest end
  const box = (u1, u2, h1, h2, z1, z2, [top, side, end]) =>
    shape([[u1, h2, z1], [u2, h2, z1], [u2, h2, z2], [u1, h2, z2]], top) +
    shape([[u1, h1, z1], [u1, h2, z1], [u1, h2, z2], [u1, h1, z2]], side) +
    shape([[u1, h1, z1], [u2, h1, z1], [u2, h2, z1], [u1, h2, z1]], end);
  const panel = (u1, u2, h1, h2, z, fill, extra) => shape([[u1, h1, z], [u2, h1, z], [u2, h2, z], [u1, h2, z]], fill, extra);
  const onSide = (u, z1, z2, h1, h2, fill) => shape([[u, h1, z1], [u, h2, z1], [u, h2, z2], [u, h1, z2]], fill);
  const light = (u, h, z, r, fill, extra = '') => {
    const [x, y] = project(u, h, z);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 800 / z).toFixed(1)}" fill="${fill}" ${extra}/>`;
  };
  const wheel = (u, z) => {
    const ring = radius => Array.from({ length: 14 }, (_, i) => {
      const a = i / 14 * Math.PI * 2;
      return [u, 0.55 + Math.sin(a) * radius, z + Math.cos(a) * radius];
    });
    return shape(ring(0.55), '#10151c') + shape(ring(0.24), '#b9c4cc');
  };
  const shadow = (u1, u2, z1, z2) => shape([[u1 - .05, 0, z1], [u2 + .05, 0, z1], [u2 + .05, 0, z2], [u1 - .05, 0, z2]], '#000', 'opacity=".3"');

  // 1. red cab with a white AFI trailer, coming towards us (we see its front)
  function coming(z) {
    const u1 = .08, u2 = .45;
    const trailer = box(u1, u2, 1.25, 4, z + 3.6, z + 16, ['#e9f0f5', '#ffffff', '#dfe8ee']);
    const stripes = [['#17598b', 1.7, 2.1], ['#04b4e3', 2.1, 2.35], ['#008d36', 2.35, 2.55], ['#ffed00', 2.55, 2.7]]
      .map(([color, a, b]) => onSide(u1, z + 4.2, z + 15.4, a, b, color)).join('');
    return shadow(u1, u2, z, z + 16) + trailer + stripes + wheel(u1, z + 12.6) + wheel(u1, z + 14.2)
      + box(u1 + .01, u2 - .01, .8, 3.3, z, z + 3, ['#ff7a4d', '#c23c12', '#e94e1b'])
      + panel(u1 + .04, u2 - .04, 2.05, 2.95, z - .02, '#12324f')                  // windscreen
      + onSide(u1 + .01, z + .5, z + 1.9, 2.05, 2.85, '#12324f')                   // side window
      + panel(u1 + .09, u2 - .09, 1.05, 1.7, z - .02, '#2b2f36')                   // grille
      + panel(u1 + .01, u2 - .01, .6, .95, z - .03, '#d5dde3')                     // bumper
      + light(u1 + .06, 1.2, z - .05, .17, '#fff6c2') + light(u2 - .06, 1.2, z - .05, .17, '#fff6c2')
      + light(u1 + .06, 1.2, z - .06, .9, '#fff3a0', 'class="beam-glow"') + light(u2 - .06, 1.2, z - .06, .9, '#fff3a0', 'class="beam-glow"')
      + wheel(u1, z + 1.3) + wheel(u1, z + 4.2);
  }

  // 2. yellow cab with a green ribbed container, driving away (we see its back)
  function going(z) {
    const u1 = .55, u2 = .92;
    const ribs = Array.from({ length: 11 }, (_, i) => onSide(u1, z + .5 + i * 1.1, z + .9 + i * 1.1, 1.55, 3.85, '#006c2a')).join('');
    return shadow(u1, u2, z, z + 16)
      + box(u1 + .01, u2 - .01, .8, 3.35, z + 13, z + 16, ['#fff58a', '#d9c800', '#ffed00'])
      + onSide(u1 + .01, z + 14.1, z + 15.5, 2.05, 2.85, '#12324f')
      + wheel(u1, z + 14.8) + wheel(u1, z + 12.2)
      + box(u1, u2, 1.25, 4, z, z + 12.4, ['#2fae62', '#008d36', '#0a7a36']) + ribs
      + panel((u1 + u2) / 2 - .004, (u1 + u2) / 2 + .004, 1.35, 3.9, z - .02, '#06451e')   // rear doors
      + panel(u1 + .07, u1 + .09, 1.5, 3.7, z - .03, '#c7e8d2') + panel(u2 - .09, u2 - .07, 1.5, 3.7, z - .03, '#c7e8d2')
      + panel(u1, u2, .75, 1.05, z - .02, '#2b2f36')
      + light(u1 + .05, .9, z - .05, .13, '#ff3b30') + light(u2 - .05, .9, z - .05, .13, '#ff3b30')
      + wheel(u1, z + 1.3) + wheel(u1, z + 2.9);
  }

  // both trucks share one journey: they appear together, cross the whole road and leave together
  const NEAR = 14, FAR = 205;                              // from the bottom of the screen to the horizon
  const TRIP = 15;                                          // seconds on the road, then straight back again
  const trucks = [{ draw: coming, from: FAR, to: NEAR }, { draw: going, from: NEAR, to: FAR }].map(truck => {
    truck.node = document.createElementNS(NS, 'g');
    truck.node.setAttribute('class', 'semi');
    truck.node.setAttribute('aria-hidden', 'true');
    return truck;
  });
  let clock = TRIP * 0.3;

  const soft = v => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };   // gentle start and end

  function render() {
    const t = clock / TRIP;
    const opacity = soft(t / 0.08) * soft((1 - t) / 0.08);
    trucks.forEach(truck => { truck.z = truck.from + (truck.to - truck.from) * t; });
    // the farther truck is placed first so that the nearer one passes in front of it
    [...trucks].sort((a, b) => b.z - a.z).forEach(truck => {
      truck.node.innerHTML = truck.draw(truck.z);
      truck.node.style.opacity = opacity.toFixed(3);
      scene.append(truck.node);
    });
  }

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;
  function tick(time) {
    const elapsed = Math.min((time - last) / 1000, 0.1);
    if (elapsed >= 1 / 30) {                                                       // 30 images per second is enough
      last = time;
      if (!calm.matches && !document.body.classList.contains('paused')) {
        clock = (clock + elapsed) % TRIP;
        render();
      }
    }
    requestAnimationFrame(tick);
  }
  render();
  requestAnimationFrame(tick);
})();
