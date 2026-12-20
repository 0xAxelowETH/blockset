/* Blockset builder: sits with one leg folded, hammers a blue block, then wipes the sweat off.
   Standalone. Add <script src="core/builder.js" defer></script> and
   <canvas data-builder role="img" aria-label="Building" style="width:240px"></canvas>
   Builder.draw(ctx, seconds) draws one moment. The motion repeats every Builder.LOOP seconds. */
(() => {
  const INK = '#0a0f3c', BLUE = '#0000ff', LIGHT = '#5a7bff', PALE = '#b9c8ff', DEEP = '#0000b0', WHITE = '#ffffff', PINK = '#f58f86';
  const SHIRT = '#4d86ff', SHIRT_LIT = '#86aeff', SHIRT_LOW = '#2f62dc', PANTS = '#2336e6', PANTS_LIT = '#4f68ff', PANTS_LOW = '#1522a6';
  const SKIN = '#ffc79a', SKIN_LOW = '#e59a6c', HAIR = '#4a2a1c', BOOT = '#35407c', BOOT_LOW = '#1c2450', GLOVE = '#ffd23f', GLOVE_LOW = '#e0a21b';
  const WOOD = '#c07a43', WOOD_LOW = '#8d5229', STEEL = '#d6def0', STEEL_LIT = '#ffffff', STEEL_LOW = '#8b98bd', SWEAT = '#49c4ff', SPARK = '#ffc928';
  const TAU = Math.PI * 2, LOOP = 4.8, HIT = .56, HITS = 5, WIPE = HIT * HITS;
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t, a = 0, b = 1) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const joint = (a, b, l1, l2) => { // where the elbow goes
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1) || .1, k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
    return [a[0] + dx / d * k - dy / d * h, a[1] + dy / d * k + dx / d * h];
  };

  /* Pixel renderer: each part is drawn small, snapped to solid pixels and flat colours, then given a one-pixel edge. */
  const pack = hex => (255 << 24 | parseInt(hex.slice(5, 7), 16) << 16 | parseInt(hex.slice(3, 5), 16) << 8 | parseInt(hex.slice(1, 3), 16)) >>> 0;
  const pixels = (w, h, left, top, unit) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }), image = x.createImageData(w, h), out = new Uint32Array(image.data.buffer);
    const part = (edge, colours, paint) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(1 / unit, 0, 0, 1 / unit, left, top);
      x.save(); paint(x); x.restore();
      const d = x.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h), flat = colours.map(pack);
      for (let i = 0; i < on.length; i++) on[i] = d[i * 4 + 3] > 127 ? 1 : 0;
      if (edge) {
        const e = pack(edge);
        for (let i = 0; i < on.length; i++) if (!on[i] && ((i % w && on[i - 1]) || (i % w < w - 1 && on[i + 1]) || on[i - w] || on[i + w])) out[i] = e;
      }
      for (let i = 0; i < on.length; i++) if (on[i]) {
        let best = flat[0], low = 1e9;
        for (const f of flat) { const r = d[i * 4] - (f & 255), g = d[i * 4 + 1] - (f >> 8 & 255), b = d[i * 4 + 2] - (f >> 16 & 255), q = r * r + g * g + b * b; if (q < low) { low = q; best = f; } }
        out[i] = best;
      }
    };
    const rim = colour => { // one more pixel around everything, so the figure reads on dark pages
      const was = out.slice(), c = pack(colour);
      for (let i = 0; i < was.length; i++) if (!was[i] && ((i % w && was[i - 1]) || (i % w < w - 1 && was[i + 1]) || was[i - w] || was[i + w])) out[i] = c;
    };
    const show = ctx => { x.putImageData(image, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, -left * unit, -top * unit, w * unit, h * unit); };
    return { part, rim, show, clear: () => out.fill(0) };
  };

  const UNIT = 2, grid = v => Math.round(v / UNIT) * UNIT, art = pixels(84, 80, 30, 46, UNIT);
  const TORSO = new Path2D('M-32 46V4L-28-10L-22-16H4L10-8V46Z'), BIB = new Path2D('M-40 52V26H-22V10H4V26H14V52Z');
  const HELMET = new Path2D('M-34-44V-56L-30-66L-24-74L-14-78H0L10-74L16-66L20-56V-44Z');

  const draw = (ctx, time) => {
    const t = (time % LOOP + LOOP) % LOOP, p = t < WIPE ? t / HIT % 1 : 0;
    // up: 0 is the hammer on the block, 1 is fully raised. The fall is faster than the lift.
    const fall = Math.max(0, Math.min(1, (p - .68) / .14)), up = t < WIPE ? ease(p, .06, .56) * (1 - fall * fall) : 0;
    const since = t < WIPE ? (p >= .82 ? p - .82 : t >= HIT ? p + .18 : 1) * HIT : t - WIPE + .18 * HIT, shock = Math.max(0, 1 - since / .16);
    const w = ease(t, WIPE + .15, WIPE + .55) * (1 - ease(t, LOOP - .5, LOOP - .08)), sweep = Math.sin((t - WIPE - .5) / .62 * TAU);
    const hx = up > .55 ? -2 : shock > 0 ? 2 : 0, hy = shock > .35 ? 2 : t > WIPE && t % .8 < .4 ? 2 : 0;

    const part = (colours, paint, edge = INK) => art.part(edge, colours, paint);
    const rect = (x, c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
    const line = (x, c, width, ...points) => { x.strokeStyle = c; x.lineWidth = width; x.lineCap = x.lineJoin = 'round'; x.beginPath(); points.forEach(q => x.lineTo(...q)); x.stroke(); };
    const sleeve = (a, b, width) => part([SHIRT, SHIRT_LIT, SHIRT_LOW], x => { line(x, SHIRT, width, a, b); line(x, SHIRT_LIT, 2.4, [a[0], a[1] - width / 2 + 2], [b[0], b[1] - width / 2 + 2]); });
    const glove = q => part([GLOVE, GLOVE_LOW], x => { const a = grid(q[0]), b = grid(q[1]); rect(x, GLOVE, a - 6, b - 6, 12, 12); rect(x, GLOVE_LOW, a - 6, b + 2, 12, 4); for (const [m, n] of [[-6, -6], [4, -6], [-6, 4], [4, 4]]) x.clearRect(a + m, b + n, 2, 2); });
    art.clear();

    const top = 26 + (shock > .3 ? 2 : 0); // the block takes the hit
    part([BLUE, LIGHT, DEEP, WHITE], x => { rect(x, BLUE, 46, top, 40, 60 - top); rect(x, LIGHT, 46, top, 40, 4); rect(x, LIGHT, 46, top, 4, 56 - top); rect(x, DEEP, 46, 54, 40, 6); rect(x, DEEP, 82, top + 4, 4, 52 - top); rect(x, WHITE, 60, top + 12, 12, 12); });

    // Far leg: knee up, foot flat on the ground.
    part([PANTS_LOW, PANTS], x => { line(x, PANTS_LOW, 13, [2, 40], [24, 18], [26, 46]); line(x, PANTS, 3, [8, 28], [22, 14]); });
    part([BOOT, BOOT_LOW], x => { rect(x, BOOT, 18, 44, 16, 12); rect(x, BOOT, 18, 50, 24, 6); rect(x, BOOT_LOW, 18, 56, 24, 4); x.clearRect(40, 50, 2, 2); });

    part([SHIRT, SHIRT_LIT, SHIRT_LOW, BLUE, DEEP, LIGHT, SPARK], x => {
      x.clip(TORSO); rect(x, SHIRT, -40, -20, 60, 80); rect(x, SHIRT_LOW, -34, 4, 6, 24);
      x.fillStyle = BLUE; x.fill(BIB); rect(x, DEEP, -34, 40, 48, 8); rect(x, BLUE, -20, -18, 6, 30); rect(x, BLUE, -4, -18, 6, 30);
      rect(x, LIGHT, -20, 10, 22, 2); rect(x, SPARK, -20, 14, 4, 4); rect(x, SPARK, -2, 14, 4, 4); rect(x, DEEP, -14, 22, 12, 8); rect(x, LIGHT, -14, 22, 12, 2);
    });

    // Near leg: folded, the shin crossing in front and the boot showing its sole.
    part([PANTS, PANTS_LIT, PANTS_LOW], x => { line(x, PANTS, 15, [-22, 42], [18, 44]); line(x, PANTS_LIT, 2.4, [-20, 37], [14, 39]); });
    part([PANTS, PANTS_LIT, PANTS_LOW], x => { line(x, PANTS, 12, [18, 48], [-10, 54]); line(x, PANTS_LIT, 2.4, [14, 45], [-8, 50]); line(x, PANTS_LOW, 3, [16, 54], [-6, 59]); });
    part([BOOT, BOOT_LOW, PALE], x => { rect(x, BOOT, -26, 46, 18, 14); rect(x, BOOT_LOW, -30, 44, 6, 16); rect(x, PALE, -30, 48, 2, 8); });

    part([SKIN, SKIN_LOW, HAIR], x => { x.translate(hx, hy); rect(x, SKIN, -38, -36, 8, 12); rect(x, SKIN_LOW, -36, -32, 4, 6); }); // ear
    part([SKIN, SKIN_LOW, HAIR, INK, PINK, SWEAT, WHITE], x => {
      x.translate(hx, hy);
      rect(x, SKIN, -32, -46, 50, 34); rect(x, SKIN_LOW, -30, -16, 46, 4); rect(x, HAIR, -32, -46, 6, 12); rect(x, HAIR, -26, -46, 4, 6);
      for (const [a, b] of [[-32, -14], [-32, -16], [16, -14], [16, -16]]) x.clearRect(a, b, 2, 2); x.clearRect(-30, -14, 2, 2); x.clearRect(14, -14, 2, 2);
      for (const e of [-14, 6]) if (w > .35 || shock > .3) { rect(x, INK, e - 2, -32, 8, 2); rect(x, INK, e - 2, -30, 2, 2); rect(x, INK, e + 4, -30, 2, 2); } else { rect(x, INK, e, -36, 6, 10); rect(x, WHITE, e + 2, -34, 2, 4); }
      rect(x, PINK, -22, -26, 6, 4); rect(x, PINK, 12, -26, 6, 4); rect(x, SKIN_LOW, -2, -28, 4, 2);
      if (w > .5) { rect(x, INK, -4, -22, 2, 2); rect(x, INK, -2, -20, 6, 2); rect(x, INK, 4, -22, 2, 2); } else if (up > .5) rect(x, INK, -2, -22, 4, 4); else rect(x, INK, -4, -22, 8, 2);
      // Sweat builds up while working and is gone after the wipe.
      const drops = t > WIPE + .95 ? 0 : Math.min(3, Math.floor(t / HIT));
      [[-20, 0], [14, .4], [-26, .7]].slice(0, drops).forEach(([a, o]) => { const y = grid(-40 + (t * .8 + o) % 1 * 16); rect(x, SWEAT, a, y, 4, 4); rect(x, SWEAT, a, y - 2, 2, 2); });
    });
    part([BLUE, LIGHT, PALE, DEEP, WHITE], x => {
      x.translate(hx, hy); x.save(); x.clip(HELMET); rect(x, BLUE, -40, -80, 70, 40); rect(x, DEEP, 10, -70, 12, 30); rect(x, DEEP, -36, -50, 60, 6);
      rect(x, LIGHT, -14, -80, 14, 38); rect(x, PALE, -12, -80, 4, 34); rect(x, LIGHT, -28, -64, 4, 10); rect(x, LIGHT, -24, -70, 4, 6); x.restore();
    });
    part([BLUE, LIGHT, DEEP], x => { x.translate(hx, hy); rect(x, BLUE, -38, -48, 64, 8); rect(x, LIGHT, -36, -48, 58, 2); rect(x, DEEP, -38, -42, 64, 2); x.clearRect(24, -48, 2, 2); x.clearRect(-38, -48, 2, 2); });

    // Free arm: rests on the knee, then wipes the brow.
    const bend = (a, b, c, k) => [0, 1].map(i => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * b[i] + k * k * c[i]);
    const free = bend([24, 8], [42, -16], [mix(-12, 12, .5 + .5 * sweep) + hx, -38], w), s2 = [4, -4], e2 = joint(s2, free, 21, 20);
    sleeve(s2, e2, 11); sleeve(e2, [mix(e2[0], free[0], .7), mix(e2[1], free[1], .7)], 9); glove(free);

    // Hammer arm, and the hammer.
    const hand = bend([30, 14], [50, -14], [36, -30], up), s1 = [-20, -2], e1 = joint(s1, hand, 31, 30);
    sleeve(e1, [mix(e1[0], hand[0], .75), mix(e1[1], hand[1], .75)], 10); sleeve(s1, e1, 13);
    const held = x => { x.translate(grid(hand[0]), grid(hand[1])); x.rotate(mix(0, -1.42, up)); };
    part([WOOD, WOOD_LOW], x => { held(x); rect(x, WOOD, -10, -2, 42, 4); rect(x, WOOD_LOW, -10, 0, 42, 2); });
    part([STEEL, STEEL_LIT, STEEL_LOW], x => { held(x); rect(x, STEEL, 28, -14, 16, 26); rect(x, STEEL_LIT, 28, -14, 4, 20); rect(x, STEEL_LOW, 28, 6, 16, 6); });
    glove(hand);

    if (shock > 0 && t > .1) part([SPARK], x => {
      const r = 18 + (1 - shock) * 14, s = shock > .5 ? 4 : 2;
      for (const a of [-2.9, -2.35, -.8, -.25]) rect(x, SPARK, grid(66 + Math.cos(a) * r), grid(22 + Math.sin(a) * r), s, s);
    }, null);
    const flick = (t - WIPE - 1.45) / .45; // drops fly off as the arm comes down
    if (flick > 0 && flick < 1) part([SWEAT], x => { for (const [a, b] of [[16, -10], [24, -3], [20, 5]]) rect(x, SWEAT, grid(30 + a * flick), grid(-38 + b * flick + 26 * flick * flick), 4, 4); }, null);
    art.rim(WHITE);
    art.show(ctx);
  };

  // View used by canvases: 160 by 156 units around the figure, two units to a pixel.
  const VIEW = [160, 156, 22, -12];
  const mount = canvas => {
    const ctx = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');
    canvas.style.aspectRatio = '160 / 156';
    let seen = true;
    const paint = time => {
      const r = Math.min(3, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const k = Math.max(1, Math.floor(Math.min(w / VIEW[0], h / VIEW[1]) * UNIT)) / UNIT; // whole device pixels
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.setTransform(k, 0, 0, k, Math.round(w / 2 - VIEW[2] * k), Math.round(h / 2 - VIEW[3] * k)); draw(ctx, time);
    };
    if (still) { new ResizeObserver(() => paint(.3)).observe(canvas); return; }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
    const loop = now => { if (seen) paint(now / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  };
  window.Builder = { draw, mount, LOOP, VIEW };
  const all = () => document.querySelectorAll('canvas[data-builder]').forEach(mount);
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', all) : all();
})();
