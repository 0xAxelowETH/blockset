/* Blockset whale: now and then, a blue whale made of square cells swims across the page and blows a spout of blocks.
   Standalone. Add <script src="core/whale.js" data-every="30" defer></script>. data-every is the pause between visits in seconds.
   Clicks pass through it, and it stays away for reduced motion. Whale.swim() calls it at once, Whale.swim('loop') picks the route.

   How it moves: a route is a heading for every cell of distance, so the spine always follows a smooth curve and the body bends
   along it. The body is sampled finely and added up per cell, and a cell grows with how much whale is in it. That keeps the
   cells on a fixed grid while the motion between them stays smooth. */
(() => {
  const every = Math.max(5, +document.currentScript?.dataset.every || 30);
  const LONG = 22, PACE = 17, BEAT = 2.9, FINE = .34, GRAVITY = 24, STEP = .5; // lengths in cells, times in seconds
  const ease = x => (x = Math.max(0, Math.min(1, x)), x * x * x * (x * (x * 6 - 15) + 10));

  /* The body at rest, nose to the right. Returns 0 empty, 1 body, 2 belly, 3 fin, 4 eye. */
  const shape = (u, v, flap = 0) => {
    if (Math.hypot(u - 11.6, v + .2) < 1.05) return 4;
    const a = u - 5, b = v - 2.6, turn = .95 + flap, along = -a * Math.sin(turn) + b * Math.cos(turn), side = a * Math.cos(turn) + b * Math.sin(turn);
    if (along > 0 && along < 7.5 && Math.abs(side) < 1.8 * Math.sqrt(1 - along / 7.6)) return 3;
    const p = (u - 4) / 13.8;
    if (Math.abs(p) < 1) {
      const r = Math.pow(1 - Math.abs(p) ** 2.4, .5);
      if (v > -6 * r && v < 4.9 * r) return v > 1.9 + Math.max(0, 5 - u) * .16 + (u > 13 ? (u - 13) * -.35 : 0) ? 2 : 1;
    }
    if (u > -17 && u < -2) { const k = (-2 - u) / 15; if (Math.abs(v + k * k * 2.6 + .5) < 4.6 * (1 - k) ** 1.15 + .95) return 1; }
    for (const [cx, cy, q] of [[-19.4, -5.4, .75], [-15.2, -6, -1.05]]) {
      const m = u - cx, n = v - cy, c = m * Math.cos(q) + n * Math.sin(q), d = -m * Math.sin(q) + n * Math.cos(q);
      if ((c / 3.9) ** 2 + (d / 1.55) ** 2 < 1) return 3;
    }
    return 0;
  };

  /* Routes: heading in radians at distance s (up is negative). mid is the distance at the middle of the page. */
  const ROUTES = {
    loop: mid => ({ extra: 118, turn: s => .16 * Math.sin(s / 13) * (1 - ease((s - mid + 80) / 30) * (1 - ease((s - mid - 130) / 30))) - Math.PI * 2 * ease((s - mid + 8) / 126) }),
    leap: mid => ({ extra: 14, turn: s => .5 * ease((s - mid + 78) / 34) - 1.45 * ease((s - mid + 46) / 40) + 1.9 * ease((s - mid + 4) / 44) - .95 * ease((s - mid - 42) / 38) }),
    wave: () => ({ extra: 10, turn: s => -.62 * Math.sin(s / 11.5) }),
  };

  /* Work out one crossing: where the spine is at every half cell, and when the whale gets there. */
  const plan = (cols, rows, name = 'loop', flip = false) => {
    const route = (ROUTES[name] || ROUTES.loop)(cols / 2 + LONG * 2), path = [];
    let x = -LONG * 2, y = 0, time = 0;
    for (let s = 0; x < cols + LONG * 2 && path.length < 4000; s += STEP) {
      const h = route.turn(s); path.push([x, y, h, time]);
      x += Math.cos(h) * STEP; y += Math.sin(h) * STEP;
      time += STEP / (PACE * (1 + .38 * Math.sin(h)));                          // slower going up, faster coming down
    }
    const seen = path.filter(p => p[0] > 0 && p[0] < cols).map(p => p[1]), top = Math.min(...seen), low = Math.max(...seen);
    const down = (rows + 3) / 2 - (top + low) / 2; for (const p of path) p[1] += down;
    const from = path[LONG / STEP][3], until = path[path.length - 1 - LONG / STEP][3];
    const trip = { cols, rows, path, flip, from, length: until - from, cells: null };
    const first = path.find(p => p[0] > cols * .2)[3] - from; trip.spouts = [];
    for (let t = first; t < trip.length - .5; t += 3.6) trip.spouts.push(t);
    return trip;
  };
  const at = (trip, s) => { // spine point at distance s
    const f = Math.max(0, Math.min(trip.path.length - 1.001, s / STEP)), i = Math.floor(f), k = f - i, a = trip.path[i], b = trip.path[i + 1];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  };
  const reached = (trip, t) => { // distance at time t
    const want = trip.from + t, p = trip.path; let a = 0, b = p.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (p[m][3] > want) b = m; else a = m; }
    return (a + Math.max(0, Math.min(1, (want - p[a][3]) / (p[b][3] - p[a][3])))) * STEP;
  };
  // The beat starts in the body and grows towards the tail.
  const beat = (u, t) => { const k = (14 - u) / 34; return Math.sin(t * BEAT + u * .13) * (.25 + 3.1 * k * k); };
  const place = (trip, s, u, v, t) => { const [x, y, h] = at(trip, s + u), w = v + beat(u, t); return [x - Math.sin(h) * w, y + Math.cos(h) * w, h]; };

  const water = (trip, t, add) => {
    const drop = (x, y, size, kind) => { // spread one block over the cells it touches
      const a = x - .5, b = y - .5, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j;
      add(i, j, (1 - p) * (1 - q) * size, kind); add(i + 1, j, p * (1 - q) * size, kind); add(i, j + 1, (1 - p) * q * size, kind); add(i + 1, j + 1, p * q * size, kind);
    };
    trip.spouts.forEach((start, n) => {
      if (t < start || t > start + 3) return;
      for (let i = 0; i < 64; i++) {
        const born = start + i * .014, age = t - born, life = 1.25 + i * 7 % 10 / 18; if (age < 0 || age > life) continue;
        const [x, y, h] = place(trip, reached(trip, born), 8, -6, born), side = (i % 2 ? 1 : -1) * (1 + (i * 37 + n * 11) % 10 * .62), jet = 17 + (i * 13) % 8;
        const vx = Math.sin(h) * jet + Math.cos(h) * (side + 5), vy = -Math.cos(h) * jet + Math.sin(h) * (side + 5);
        drop(x + vx * age, y + vy * age + GRAVITY * age * age / 2, 1.5 * Math.min(1, (life - age) / .4), i % 3 ? 5 : 6);
      }
    });
    for (let i = 0; i < 12; i++) { // a short wake behind the tail
      const born = (Math.floor(t / .13) - i) * .13, age = t - born; if (born < 0) continue;
      const [x, y] = place(trip, reached(trip, born), -20, -3 + Math.sin(born * 31) * 3, born);
      drop(x, y - age * 1.5, .8 * (1 - age / 1.6), 6);
    }
  };

  /* Paint the trip at time t. colours: [unused, body, belly, fin, eye, water, foam] as [r, g, b]. */
  const draw = (ctx, trip, cell, t, colours) => {
    const { cols, rows, flip } = trip, sum = trip.cells ||= new Float32Array(cols * rows * 4); sum.fill(0);
    const add = (i, j, n, kind) => { if (i < 0 || j < 0 || i >= cols || j >= rows || n <= 0) return; const k = (j * cols + i) * 4, c = colours[kind]; sum[k] += n; sum[k + 1] += n * c[0]; sum[k + 2] += n * c[1]; sum[k + 3] += n * c[2]; };
    water(trip, t, add);
    const s = reached(trip, t), flap = Math.sin(t * BEAT * .5) * .42, dot = FINE * FINE, blink = t % 3.1 > 2.95;
    for (let u = -LONG - 1; u < 18; u += FINE) {
      const [x, y, h] = at(trip, s + u), lift = beat(u, t), sin = Math.sin(h), cos = Math.cos(h);
      if (x < -11 || x > cols + 11) continue;
      for (let v = -11; v < 11; v += FINE) { const kind = shape(u, v, flap); if (kind) { const w = v + lift; add(Math.floor(x - sin * w), Math.floor(y + cos * w), dot, kind === 4 && blink ? 1 : kind); } }
    }
    for (let j = 0, k = 0; j < rows; j++) for (let i = 0; i < cols; i++, k += 4) {
      const n = sum[k]; if (n < .08) continue;
      const size = (cell - 1) * Math.min(1, Math.sqrt(n) * 1.08), gap = (cell - 1 - size) / 2;
      ctx.fillStyle = `rgb(${sum[k + 1] / n | 0},${sum[k + 2] / n | 0},${sum[k + 3] / n | 0})`;
      ctx.fillRect((flip ? cols - 1 - i : i) * cell + gap, j * cell + gap, size, size);
    }
  };
  const PAINT = ['#000000', '#0000ff', '#b9c8ff', '#0000b0', '#ffffff', '#5c7dff', '#b9c8ff'];
  const palette = (body = PAINT[1]) => {
    const c = document.createElement('canvas').getContext('2d'); c.fillStyle = body; // the canvas turns any colour into #rrggbb
    return PAINT.map((p, i) => i === 1 && /^#/.test(c.fillStyle) ? c.fillStyle : p).map(p => [1, 3, 5].map(n => parseInt(p.slice(n, n + 2), 16)));
  };
  const own = () => { const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim(); return palette(v('--whale') || PAINT[1]); };

  const quiet = matchMedia('(prefers-reduced-motion: reduce)'), names = Object.keys(ROUTES); let canvas, timer, off = false, turn = 0;
  const later = wait => { clearTimeout(timer); if (!off) timer = setTimeout(swim, wait * 1000); };
  const swim = name => {
    if (canvas || quiet.matches) return;
    if (document.hidden) return later(5);
    const cell = innerWidth < 640 ? 8 : 12, rows = Math.ceil(innerHeight / cell), cols = Math.ceil(innerWidth / cell), dpr = Math.min(2, devicePixelRatio || 1);
    const trip = plan(cols, rows, ROUTES[name] ? name : names[turn % names.length], turn % 2 === 1), colours = own(); turn++;
    canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
    canvas.width = cols * cell * dpr; canvas.height = rows * cell * dpr;
    canvas.style.cssText = `position:fixed;left:0;top:0;width:${cols * cell}px;height:${rows * cell}px;max-width:none;z-index:45;pointer-events:none`;
    document.body.append(canvas);
    const ctx = canvas.getContext('2d'); let t = 0, last; ctx.scale(dpr, dpr);
    const loop = now => {
      t += Math.min(.05, (now - (last ?? now)) / 1000); last = now;
      if (t > trip.length || off) { canvas.remove(); canvas = null; return later(every * (.7 + Math.random() * .6)); }
      ctx.clearRect(0, 0, cols * cell, rows * cell); draw(ctx, trip, cell, t, colours);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
  window.Whale = { swim, plan, draw, shape, palette, routes: names, start() { off = false; later(1); }, stop() { off = true; clearTimeout(timer); } };
  if (!new URLSearchParams(location.search).has('still')) later(5);
})();
