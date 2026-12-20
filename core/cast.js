/* Blockset cast: six animated pixel characters. Standalone.
   Add <script src="core/cast.js" defer></script> and
   <canvas data-cast="whale" role="img" aria-label="A whale" style="width:240px"></canvas>
   Names: whale, robot, snail, owl, vault, astronaut. Every motion repeats after Cast.LOOP seconds. */
(() => {
  const INK = '#0a0f3c', BLUE = '#0000ff', LIGHT = '#5a7bff', PALE = '#b9c8ff', DEEP = '#0000b0', WHITE = '#ffffff', PINK = '#ff8ac0';
  const GOLD = '#ffc928', AMBER = '#e0951b', STEEL = '#d6def0', LOW = '#8b98bd', CYAN = '#5fe3ff', NIGHT = '#141a52', SEA = '#3f5cff';
  const TAU = Math.PI * 2, LOOP = 4, UNIT = 2, W = 80, H = 64, LEFT = 40, TOP = 40; // 160 by 128 units, ground at y = 44
  const pack = hex => (255 << 24 | parseInt(hex.slice(5, 7), 16) << 16 | parseInt(hex.slice(3, 5), 16) << 8 | parseInt(hex.slice(1, 3), 16)) >>> 0;
  const grid = v => Math.round(v / UNIT) * UNIT;

  /* Pixel renderer, as in crab.js: parts are snapped to flat colours and given a one-pixel edge. */
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }), image = x.createImageData(W, H), out = new Uint32Array(image.data.buffer);
  const near = (on, i) => (i % W && on[i - 1]) || (i % W < W - 1 && on[i + 1]) || on[i - W] || on[i + W];
  const part = (colours, paint, edge = INK) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(1 / UNIT, 0, 0, 1 / UNIT, LEFT, TOP); x.save(); paint(); x.restore();
    const d = x.getImageData(0, 0, W, H).data, on = new Uint8Array(W * H), flat = colours.map(pack);
    for (let i = 0; i < on.length; i++) on[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    if (edge) { const e = pack(edge); for (let i = 0; i < on.length; i++) if (!on[i] && near(on, i)) out[i] = e; }
    for (let i = 0; i < on.length; i++) if (on[i]) {
      let best = flat[0], low = 1e9;
      for (const f of flat) { const r = d[i * 4] - (f & 255), g = d[i * 4 + 1] - (f >> 8 & 255), b = d[i * 4 + 2] - (f >> 16 & 255), q = r * r + g * g + b * b; if (q < low) { low = q; best = f; } }
      out[i] = best;
    }
  };
  const rect = (f, ...r) => { x.fillStyle = f; x.fillRect(...r); };
  const round = (f, a, b, w, h, r) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const oval = (f, a, b, rx, ry = rx) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, TAU); x.fill(); };
  const poly = (f, ...p) => { x.fillStyle = f; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.fill(); };
  const line = (f, w, ...p) => { x.strokeStyle = f; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.stroke(); };
  const eye = (a, b, shut) => shut ? rect(INK, a - 1, b + 4, 8, 2) : (rect(INK, a, b, 6, 10), rect(WHITE, a + 2, b + 2, 2, 4));
  const coin = (a, b, turn = 0) => part([GOLD, AMBER, WHITE], () => { const w = [8, 6, 2, 6][turn & 3]; oval(GOLD, a, b, w, 8); if (w > 4) rect(AMBER, a - 2, b - 4, 4, 8); if (w === 8) rect(WHITE, a - 6, b - 2, 2, 4); });

  const CAST = {
    // Holds a lot. For large transfers.
    whale(t, s) {
      const y = grid(s(1) * 3), tail = s(2) * 5, blow = t % 2;
      for (let k = 0; k < 6; k++) { const u = (t * 1.5 + k / 6) % 1, side = k % 2 ? 1 : -1; part([CYAN, WHITE], () => rect(k % 3 ? CYAN : WHITE, grid(-16 + side * 20 * u), grid(y - 24 - 44 * u * (1.25 - u)), 4, 4), null); }
      part([SEA, LIGHT], () => line(LIGHT, 5, [-16, y - 18], [-16, y - 34 + s(4) * 2]));
      coin(-16, grid(y - 46 + s(4) * 4), Math.floor(t * 6));
      part([BLUE, LIGHT, DEEP], () => { line(BLUE, 16, [22, y + 18], [42, y + 8], [50, y - 8 + tail]); x.translate(51, y - 14 + tail); oval(BLUE, -10, -4, 12, 6); oval(BLUE, 10, -4, 12, 6); rect(LIGHT, -16, -8, 10, 2); rect(LIGHT, 6, -8, 10, 2); });
      part([BLUE, LIGHT, DEEP, PALE, INK, WHITE, PINK], () => {
        x.translate(0, y); x.beginPath(); x.roundRect(-52, -18, 84, 60, [26, 30, 26, 24]); x.clip();
        rect(BLUE, -60, -20, 100, 70); rect(LIGHT, -44, -18, 56, 4); rect(PALE, -60, 24, 80, 20); for (let k = 0; k < 4; k++) rect(LIGHT, -44 + k * 16, 28, 2, 14); rect(DEEP, 20, 20, 14, 24);
        eye(-38, 2, t % 4 > 3.7); rect(PINK, -46, 14, 6, 4); rect(INK, -50, 20, 18, 2); rect(INK, -34, 18, 2, 2);
      });
      part([DEEP, BLUE], () => { x.translate(-8, y + 24); x.rotate(.5 + s(2) * .3); oval(DEEP, 0, 8, 8, 15); });
    },
    // Works for you. For agents and automation.
    robot(t, s) {
      const y = grid(Math.max(0, s(4)) * 2), look = grid(s(1) * 4), tap = Math.floor(t * 8) % 2;
      for (let k = 0; k < 4; k++) { const u = (t / 2 + k / 4) % 1; part([LIGHT, CYAN], () => rect(k % 2 ? CYAN : LIGHT, [-54, 50, -46, 42][k], grid(24 - u * 70), 6, 4), null); }
      part([LOW, STEEL], () => { rect(LOW, -14, 24, 10, 18); rect(LOW, 4, 24, 10, 18); rect(STEEL, -18, 38, 16, 6); rect(STEEL, 2, 38, 16, 6); });
      part([GOLD, AMBER, WHITE, LOW], () => { rect(LOW, -2, y - 60, 4, 12); oval(t % 1 < .5 ? GOLD : AMBER, 0, y - 64, 6); rect(WHITE, -4, y - 68, 2, 2); });
      part([STEEL, LOW, BLUE, WHITE, LIGHT], () => { round(STEEL, -20, y - 8, 40, 34, 6); rect(LOW, -20, y + 18, 40, 8); rect(BLUE, -8, y - 2, 16, 14); rect(t % 1 < .5 ? WHITE : LIGHT, -4, y + 2, 8, 6); });
      part([BLUE, LIGHT, DEEP], () => { rect(DEEP, -36, y - 38, 8, 16); rect(DEEP, 28, y - 38, 8, 16); });
      part([BLUE, LIGHT, DEEP, NIGHT, CYAN, WHITE], () => {
        round(BLUE, -30, y - 52, 60, 46, 8); rect(LIGHT, -24, y - 52, 48, 4); rect(DEEP, -28, y - 12, 56, 6); round(NIGHT, -24, y - 44, 48, 30, 6);
        if (t % 4 > 3.5) { rect(CYAN, -16, y - 30, 10, 4); rect(CYAN, 6, y - 30, 10, 4); } else { rect(CYAN, -14 + look, y - 38, 8, 12); rect(CYAN, 6 + look, y - 38, 8, 12); rect(WHITE, -12 + look, y - 36, 2, 4); rect(WHITE, 8 + look, y - 36, 2, 4); }
        rect(CYAN, -4 + look, y - 22, 8, 2);
      });
      part([NIGHT, LOW, STEEL, WHITE, BLUE], () => { rect(NIGHT, -30, 14, 60, 22); rect(LOW, -30, 14, 60, 2); rect(BLUE, -6, 20, 12, 10); rect(WHITE, -2, 24, 4, 2); rect(STEEL, -38, 36, 76, 6); });
      for (const k of [0, 1]) part([STEEL, LOW], () => { const a = k ? 26 : -36, b = 28 - ((tap + k) % 2 ? 4 : 0); rect(STEEL, a, b, 10, 10); rect(LOW, a, b + 8, 10, 2); });
    },
    // Takes its time. For slow or queued transactions.
    snail(t, s) {
      const go = (1 + s(2)) / 2, reach = grid(go * 8), y = grid(-go * 2);
      part([PALE, LIGHT], () => { for (let k = 0; k < 4; k++) rect(k % 2 ? PALE : LIGHT, -74 + k * 12 + grid(t * 12 % 24) - 12, 42, 6, 2); }, null);
      for (const k of [0, 1]) { // eyes on stalks
        const a = 40 + reach + k * 14, b = -14 + s(1 + k) * 2;
        part([PALE, LIGHT], () => line(PALE, 5, [38 + reach + k * 8, 18], [a, b + 4]));
        part([WHITE, INK], () => { rect(WHITE, grid(a) - 6, grid(b) - 8, 12, 12); if (t % 4 > 3.7) rect(INK, grid(a) - 4, grid(b) - 2, 8, 2); else rect(INK, grid(a), grid(b) - 6, 4, 8); });
      }
      part([PALE, LIGHT, WHITE, INK, PINK], () => {
        line(PALE, 15, [-40, 36], [24, 36]); line(PALE, 20, [26, 34], [42 + reach, 24]); poly(PALE, [-62, 43], [-36, 28], [-36, 43]); rect(LIGHT, -56, 40, 96, 4);
        rect(INK, 44 + reach, 28, 6, 2); rect(INK, 50 + reach, 26, 2, 2); rect(PINK, 36 + reach, 26, 6, 4);
      });
      part([BLUE, LIGHT, DEEP, WHITE], () => { // the shell is a block with a square spiral
        x.translate(0, y); rect(BLUE, -40, -26, 56, 56); for (const [a, b] of [[-40, -26], [14, -26], [-40, 28], [14, 28]]) x.clearRect(a, b, 2, 2);
        rect(LIGHT, -38, -26, 52, 4); rect(LIGHT, -40, -24, 4, 48); rect(DEEP, -38, 24, 54, 6); rect(DEEP, 12, -22, 4, 50);
        for (const r of [[-30, -16, 36, 4], [2, -16, 4, 36], [-24, 16, 30, 4], [-24, -6, 4, 26], [-24, -6, 18, 4], [-10, -6, 4, 16], [-16, 6, 10, 4]]) rect(WHITE, ...r);
      });
    },
    // Reads everything twice. For checks and reviews.
    owl(t, s) {
      const y = grid(Math.max(0, s(2)) * 2), scan = s(1), look = grid(scan * 4), shut = t % 2 > 1.82;
      part([GOLD, AMBER], () => { for (const a of [-18, 6]) { rect(GOLD, a, 36, 12, 8); rect(AMBER, a + 4, 40, 2, 4); rect(AMBER, a + 8, 40, 2, 4); } });
      part([BLUE, LIGHT, DEEP, PALE], () => {
        x.translate(0, y); poly(BLUE, [-30, -54], [-12, -42], [-30, -26]); poly(BLUE, [30, -54], [12, -42], [30, -26]);
        round(BLUE, -32, -44, 64, 82, 22); rect(LIGHT, -14, -44, 28, 4); round(PALE, -20, 0, 40, 36, 14);
        for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) rect(LIGHT, -14 + a * 12 + (b % 2) * 4 - 2, 8 + b * 8, 6, 2);
      });
      part([DEEP, BLUE], () => { x.translate(0, y); round(DEEP, -40, -8, 14, 36, 7); });
      for (const a of [-14, 14]) part([WHITE, PALE, INK, BLUE], () => { x.translate(a, y - 20); oval(PALE, 0, 0, 14); oval(WHITE, 0, -1, 12); if (shut) { rect(BLUE, -12, -12, 24, 14); rect(INK, -8, 2, 16, 2); } else { rect(INK, look - 4, -6, 8, 12); rect(WHITE, look, -4, 4, 4); } });
      part([GOLD, AMBER], () => poly(GOLD, [-6, y - 12], [6, y - 12], [0, y]));
      const a = grid(30 + scan * 8), b = grid(2 + y + s(2) * 2); // magnifier
      part([AMBER, GOLD], () => line(AMBER, 6, [a, b + 16], [a, b + 34]));
      part([STEEL, LOW, WHITE, CYAN], () => { oval(LOW, a, b, 17); oval(STEEL, a, b, 16); oval(CYAN, a, b, 11); rect(WHITE, a - 6, b - 6, 4, 6); rect(WHITE, a - 2, b - 8, 4, 2); });
      part([DEEP, BLUE], () => round(DEEP, a - 8, b + 22, 16, 12, 5));
    },
    // Keeps things safe. For locks, savings and staking.
    vault(t, s) {
      const beat = t % 2, drop = beat < .6 ? beat / .6 : null, thud = beat > .6 && beat < .74 ? 2 : 0, spin = s(1) * 2.4;
      if (drop !== null) coin(0, grid(-72 + 34 * drop * drop), Math.floor(t * 10));
      for (const a of [-28, 14]) part([DEEP, NIGHT], () => { rect(DEEP, a, 34, 14, 10); rect(NIGHT, a, 40, 14, 4); });
      part([BLUE, LIGHT, DEEP], () => { const up = s(2) * 6; line(BLUE, 9, [-36, 8], [-50, 14 - up]); line(BLUE, 9, [36, 8], [50, 14 + up]); });
      part([BLUE, LIGHT, DEEP, NIGHT, INK, WHITE, PINK], () => {
        x.translate(0, thud); round(BLUE, -40, -42, 80, 80, 6); rect(LIGHT, -36, -42, 72, 4); rect(LIGHT, -40, -38, 4, 66); rect(DEEP, -36, 32, 72, 6); rect(DEEP, 36, -36, 4, 70);
        rect(NIGHT, -12, -42, 24, 4); x.strokeStyle = DEEP; x.lineWidth = 2; x.strokeRect(-31, -33, 62, 60);
        for (const b of [-24, 10]) rect(LIGHT, 34, b, 4, 12);
        eye(-18, -28, t % 4 > 3.7); eye(12, -28, t % 4 > 3.7); rect(PINK, -28, -18, 6, 4); rect(PINK, 22, -18, 6, 4); rect(INK, -4, -18, 8, 2);
      });
      part([STEEL, LOW, WHITE], () => { x.translate(0, 8 + thud); oval(LOW, 0, 0, 17); oval(STEEL, 0, 0, 14); for (let k = 0; k < 4; k++) { const q = spin + k * TAU / 4; line(LOW, 4, [0, 0], [Math.cos(q) * 13, Math.sin(q) * 13]); } oval(WHITE, 0, 0, 4); });
    },
    // Went too far. For launches and missing pages.
    astronaut(t, s) {
      const y = grid(s(1) * 5) - 2, wave = s(4) * 8;
      part([WHITE, PALE, CYAN, GOLD], () => { [[-66, -60], [-48, -10], [58, -56], [66, 4], [-60, 30], [44, 36], [10, -74]].forEach(([a, b], k) => { if ((Math.floor(t * 2) + k) % 4) rect([LIGHTS[k % 3]][0], a, b, k % 3 ? 2 : 4, k % 3 ? 2 : 4); }); }, null);
      part([DEEP, NIGHT], () => round(DEEP, -28, y - 2, 56, 32, 6));
      part([LOW, STEEL], () => line(LOW, 3, [-40, y + 24], [-40, y - 34]));
      part([BLUE, LIGHT], () => { for (let k = 0; k < 14; k++) rect(k < 2 ? LIGHT : BLUE, -68 + k * 2, y - 34 + grid(Math.sin(t * TAU + k * .5) * 2), 2, 18); });
      part([WHITE, STEEL, LOW, BLUE], () => { const k = s(2) * 2; line(STEEL, 14, [-9, y + 24], [-12, y + 36 + k]); line(STEEL, 14, [9, y + 24], [12, y + 36 - k]); });
      part([WHITE, STEEL, BLUE, LIGHT, GOLD], () => { round(WHITE, -20, y - 6, 40, 34, 8); rect(STEEL, -18, y + 20, 36, 6); rect(BLUE, -10, y + 2, 20, 12); rect(GOLD, -6, y + 6, 4, 4); rect(LIGHT, 2, y + 6, 4, 4); });
      part([WHITE, STEEL], () => line(WHITE, 11, [-20, y + 4], [-38, y + 8])); part([WHITE, STEEL], () => line(WHITE, 11, [20, y + 4], [36, y - 2], [44 + wave * .6, y - 18]));
      for (const q of [[-40, y + 8], [44 + wave * .6, y - 20]]) part([BLUE, DEEP], () => { const a = grid(q[0]), b = grid(q[1]); rect(BLUE, a - 6, b - 6, 12, 12); rect(DEEP, a - 6, b + 4, 12, 2); });
      part([WHITE, STEEL, LOW, NIGHT, CYAN, LIGHT, PINK], () => {
        x.translate(0, y); oval(WHITE, 0, -30, 31, 29); oval(STEEL, 0, -28, 27, 24); round(NIGHT, -22, -46, 44, 32, 12);
        if (t % 4 > 3.7) { rect(WHITE, -12, -30, 8, 2); rect(WHITE, 6, -30, 8, 2); } else { rect(WHITE, -10, -36, 4, 10); rect(WHITE, 8, -36, 4, 10); }
        rect(PINK, -18, -24, 4, 4); rect(PINK, 14, -24, 4, 4); rect(WHITE, -2, -22, 6, 2); rect(LIGHT, -14, -42, 10, 2); rect(LIGHT, -18, -40, 2, 6);
      });
    }
  };
  const LIGHTS = [GOLD, PALE, CYAN];

  const draw = (ctx, name, time) => {
    const t = (time % LOOP + LOOP) % LOOP; out.fill(0);
    CAST[name](t, n => Math.sin(t / LOOP * TAU * n));
    const was = out.slice(), white = pack(WHITE); // a white rim, so dark edges read on dark pages
    for (let i = 0; i < was.length; i++) if (!was[i] && [i % W && was[i - 1], i % W < W - 1 && was[i + 1], was[i - W], was[i + W]].includes(pack(INK))) out[i] = white;
    x.putImageData(image, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, -LEFT * UNIT, -TOP * UNIT, W * UNIT, H * UNIT);
  };
  const mount = canvas => {
    const name = canvas.dataset.cast; if (!CAST[name] || canvas.dataset.on) return;
    canvas.dataset.on = '1'; canvas.width = W; canvas.height = H; canvas.style.aspectRatio = '5 / 4'; canvas.style.imageRendering = 'pixelated';
    const ctx = canvas.getContext('2d'), paint = t => { ctx.setTransform(1 / UNIT, 0, 0, 1 / UNIT, LEFT, TOP); ctx.clearRect(-200, -200, 400, 400); draw(ctx, name, t); };
    paint(.9);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still')) return;
    let seen = true, last = 0;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
    const loop = now => { if (seen && now - last > 32) { last = now; paint(now / 1000); } if (canvas.isConnected) requestAnimationFrame(loop); else delete canvas.dataset.on; };
    requestAnimationFrame(loop);
  };
  const all = () => document.querySelectorAll('canvas[data-cast]').forEach(mount);
  window.Cast = { names: Object.keys(CAST), draw, mount, all, LOOP };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', all) : all();
})();
