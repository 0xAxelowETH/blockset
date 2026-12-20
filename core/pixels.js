/* Blockset pixel loaders: nine small scenes on a 60 by 40 grid. Standalone.
   Add <script src="core/pixels.js" defer></script> and
   <canvas data-pixel="jump" role="img" aria-label="Loading" style="width:120px"></canvas>
   Widths that are multiples of 60px stay sharpest. Colours come from --accent, --ink, --soft, --mid and --pop. */
(() => {
  const W = 60, H = 40, TAU = Math.PI * 2;
  const mod = (a, n) => (a % n + n) % n;

  /* Scenes call d(colour, x, y, w, h). Colours: a accent, i ink, s soft, m mid, p pop, w white, l light accent. */
  const art = (d, rows, x, y) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') d(c, x + i, y + j, 1, 1); }));
  const coin = (d, x, y, t) => { const w = [5, 3, 1, 3][mod(Math.floor(t * 12), 4)]; d('p', x + (5 - w) / 2, y, w, 5); if (w === 5) d('w', x + 2, y + 1, 1, 3); };
  const block = (d, x, y, n = 8, c = 'a') => { d(c, x, y, n, n); if (c === 'a') { d('l', x, y, n, 1); d('l', x, y, 1, n); } };

  const ROCKET = ['.....i.....', '....iai....', '...iaaai...', '...iaaai...', '..iaawaai..', '..iawwwai..', '..iaawaai..', '..iaaaaai..', '..iaaaaai..', '.iiaaaaaii.', 'iaiaaaaaiai', 'iaiiiiiiiai', 'ii..iii..ii'];
  const PEN = ['......ii', '.....iai', '....iaai', '...iaai.', '..iaai..', '.iaai...', '.iwi....', 'ii......'];
  const LOOP = [[0, 0]]; // a closed path over a 10 by 6 board
  for (let y = 0; y < 6; y++) for (let k = 1; k < 10; k++) LOOP.push([y % 2 ? 10 - k : k, y]);
  for (let y = 5; y > 0; y--) LOOP.push([0, y]);
  const INK_LINE = Array.from({ length: 90 }, (_, n) => { const u = n / 89; return [8 + u * 36 + Math.sin(u * 22) * 3, 22 - Math.cos(u * 22) * 6 * (1 - u * .6)]; });

  const SCENES = {
    // A block runs, jumps and knocks a coin out of the block above.
    jump(d, t) {
      const s = mod(t, 2), x = Math.round(17 + (1.2 - s) * 40), p = (s - .85) / .7, up = p > 0 && p < 1 ? Math.round(40 * p * (1 - p)) : 0, hit = s - 1.2;
      d('i', 0, 35, W, 5); for (let k = 0; k < 8; k++) d('m', mod(Math.round(k * 10 - t * 40), 80) - 10, 37, 4, 1);
      if (hit > 0 && hit < .45) coin(d, x + 3, Math.round(6 - 24 * hit * (1 - hit * 1.4)), t);
      const y = hit > 0 && hit < .12 ? 5 : 7;
      block(d, x, y, 10, hit > 0 ? 'm' : 'a'); d(hit > 0 ? 's' : 'w', x + 3, y + 3, 4, 4);
      const top = 24 - up, step = Math.floor(t * 10) % 2;
      block(d, 18, top, 9); d('w', 22, top + 2, 1, 3); d('w', 25, top + 2, 1, 3);
      if (up) { d('i', 18, top + 9, 2, 1); d('i', 25, top + 9, 2, 1); } else { d('i', 19 + step, top + 9, 2, 2); d('i', 24 - step, top + 9, 2, 2); }
    },
    // A round-cornered block eats a line of smaller ones.
    chomp(d, t) {
      for (let k = 0; k < 7; k++) { const x = Math.round(60 - mod(t * 30 + k * 10, 70)); if (x > 17) d('i', x, 19, 3, 3); }
      const m = [0, 3, 6, 9, 6, 3][mod(Math.floor(t * 18), 6)];
      for (let y = 0; y < 19; y++) {
        const dy = Math.abs(y - 9), inset = dy === 9 ? 4 : dy === 8 ? 2 : dy > 5 ? 1 : 0;
        for (let x = inset; x < 19 - inset; x++) if (!(x > 8 && dy < m * (x - 8) / 10)) d(y < 2 || x < 2 && dy < 5 ? 'l' : 'a', 6 + x, 11 + y, 1, 1);
      }
      d('w', 15, 14, 2, 3);
    },
    // A chain of blocks follows a path and grows as it eats.
    snake(d, t) {
      const at = Math.floor(t * 14), lap = Math.floor(at / 15), long = 5 + lap % 4 * 3, cell = n => LOOP[mod(n, 60)];
      for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) d('s', 7 + x * 5 - 3 + 1, 5 + y * 5 + 1, 1, 1);
      const food = cell((lap + 1) * 15); d('p', 3 + food[0] * 5 + 1, 4 + food[1] * 5 + 1, 3, 3);
      for (let k = long; k >= 0; k--) { const [x, y] = cell(at - k), [a, b] = cell(at - k + 1); d('a', 3 + x * 5, 4 + y * 5, 4, 4); if (k) d('a', 3 + x * 5 + (a - x) * 2, 4 + y * 5 + (b - y) * 2, 4, 4); }
      const [x, y] = cell(at); d('w', 4 + x * 5, 5 + y * 5, 1, 2); d('w', 6 + x * 5, 5 + y * 5, 1, 2);
    },
    // Launch.
    rocket(d, t) {
      for (let k = 0; k < 14; k++) { const v = 18 + k % 3 * 14; d(k % 3 ? 'm' : 's', k * 23 % W, Math.floor(mod(k * 17 + t * v, H + 4)) - 4, 1, 1 + k % 3); }
      const x = 25 + Math.round(Math.sin(t * 3)), y = 8 + Math.round(Math.sin(t * 2.1) * 1.4), f = mod(Math.floor(t * 14), 3);
      art(d, ROCKET, x, y);
      d('p', x + 3, y + 13, 5, 3 + f); d('p', x + 4, y + 16 + f, 3, 3); d('w', x + 5, y + 13, 1, 3 + f);
    },
    // Blocks cross from one side to the other.
    bridge(d, t) {
      for (let x = 0; x < W; x += 4) d('s', mod(x + Math.floor(t * 4), W), 36 + x / 4 % 2 * 2, 3, 1);
      for (let x = 14; x < 46; x++) { const u = (x - 30) / 16, y = Math.round(9 + 11 * (1 - u * u)); d('i', x, y, 1, 1); if (x % 4 === 2) d('m', x, y + 1, 1, 24 - y); }
      for (let k = 0; k < 3; k++) { const x = Math.round(mod(t * 16 + k * 24, 72)) - 8; block(d, x, 19, 6, x > 26 ? 'a' : 'm'); }
      d('i', 0, 25, W, 2); d('m', 12, 8, 3, 28); d('a', 45, 8, 3, 28); d('i', 11, 7, 5, 1); d('i', 44, 7, 5, 1);
    },
    // Coins drop into a wallet.
    wallet(d, t) {
      const s = mod(t, .9) / .9, y = Math.round(-5 + 24 * s * s), thud = s < .15 ? 1 : 0;
      coin(d, 27, y, t);
      d('i', 14, 18 + thud, 32, 18 - thud); d('a', 15, 19 + thud, 30, 16 - thud); d('l', 15, 19 + thud, 30, 1); d('i', 22, 18 + thud, 15, 2);
      d('i', 36, 25, 11, 6); d('w', 37, 26, 9, 4); d('a', 39, 27, 2, 2);
    },
    // A gas gauge that swings.
    gas(d, t) {
      for (let k = 0; k <= 60; k++) { const a = Math.PI * (1 + k / 60), c = k < 24 ? 'a' : k < 42 ? 'm' : 'p'; for (const r of [17, 18, 19]) if (k % 12 > 1) d(c, Math.round(30 + Math.cos(a) * r), Math.round(29 + Math.sin(a) * r), 1, 1); }
      const a = Math.PI * (1.36 + .24 * Math.sin(t * 2.2) + .07 * Math.sin(t * 9));
      for (let r = 0; r < 14; r++) d('i', Math.round(29 + Math.cos(a) * r), Math.round(28 + Math.sin(a) * r), 2, 2);
      d('i', 27, 26, 6, 6); d('w', 29, 28, 2, 2); d('i', 18, 35, 24, 2);
    },
    // Waiting for a signature.
    sign(d, t) {
      const n = Math.min(89, Math.floor(mod(t, 2.4) / 1.8 * 90));
      for (let x = 6; x < 54; x += 3) d('m', x, 32, 2, 1);
      for (let k = 0; k <= n; k++) d('a', Math.round(INK_LINE[k][0]), Math.round(INK_LINE[k][1]), 2, 2);
      const [x, y] = INK_LINE[n]; art(d, PEN, Math.round(x) + 1, Math.round(y) - 7);
    },
    // Test funds drip into a bucket.
    faucet(d, t) {
      const s = mod(t, .8) / .8, full = Math.floor(mod(t / .8, 9));
      d('i', 8, 6, 22, 7); d('a', 8, 7, 21, 5); d('l', 8, 7, 21, 1); d('i', 24, 12, 8, 6); d('a', 25, 11, 6, 6); d('i', 15, 2, 7, 4); d('p', 12, 1, 13, 2);
      if (s > .2) block(d, 26, Math.round(17 + 16 * ((s - .2) / .8) ** 2), 4);
      d('i', 18, 27, 2, 11); d('i', 36, 27, 2, 11); d('i', 18, 37, 20, 2); if (full) d('a', 20, 37 - full, 16, full); if (full) d('l', 20, 37 - full, 16, 1);
    }
  };

  const FALLBACK = { a: '#0000ff', i: '#0b0c0e', s: '#e2e3de', m: '#b9bac2', p: '#ffc928', w: '#ffffff', l: '#6d8bff' };
  const NAMES = { a: '--accent', i: '--ink', s: '--soft', m: '--mid', p: '--pop' };
  const mount = canvas => {
    const scene = SCENES[canvas.dataset.pixel]; if (!scene || canvas.dataset.on) return;
    canvas.dataset.on = '1'; canvas.width = W; canvas.height = H; canvas.style.aspectRatio = '3 / 2'; canvas.style.imageRendering = 'pixelated';
    const ctx = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');
    let colours, frame = 0, seen = true;
    const read = () => {
      const css = getComputedStyle(canvas); colours = { ...FALLBACK };
      for (const k in NAMES) colours[k] = css.getPropertyValue(NAMES[k]).trim() || FALLBACK[k];
      if (colours.p === colours.a) colours.p = FALLBACK.p;                       // keep coins apart from blocks
      if (/^#fff(fff)?$/i.test(colours.a)) { colours.w = css.getPropertyValue('--bg').trim(); colours.l = '#d3d6ff'; } // white blocks need dark eyes
    };
    const d = (c, x, y, w, h) => { ctx.fillStyle = colours[c]; ctx.fillRect(x, y, w, h); };
    const paint = t => { if (frame++ % 20 === 0) read(); ctx.clearRect(0, 0, W, H); scene(d, t); };
    if (still) { paint(1.25); new MutationObserver(() => { frame = 0; paint(1.25); }).observe(document.documentElement, { attributeFilter: ['data-vibe'] }); return; }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
    const loop = now => { if (seen) paint(now / 1000); if (canvas.isConnected) requestAnimationFrame(loop); else delete canvas.dataset.on; };
    requestAnimationFrame(loop);
  };
  const all = () => document.querySelectorAll('canvas[data-pixel]').forEach(mount);
  window.Pixels = { SCENES, mount, all, W, H };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', all) : all();
})();
