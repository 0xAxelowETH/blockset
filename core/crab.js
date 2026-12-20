/* Blockset mascot: a blue square with one huge claw, one small claw and six legs that roams the page.
   Standalone. Add <script src="core/crab.js" defer></script> to any page.
   Add <div data-crab-blocks="6"></div> and it walks over and crushes that row of blocks in its big claw.
   It never blocks clicks, moves away from the pointer, and stands still for reduced motion.
   Crab.stop() and Crab.start() turn it off and on. Crab.draw(ctx, pose) draws one pose. */
(() => {
  const INK = '#0a0f3c', BLUE = '#0000ff', LIGHT = '#5a7bff', PALE = '#b9c8ff', DEEP = '#0000b0', LEG = '#2038f0', WHITE = '#ffffff', PINK = '#ff8ac0';
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const smooth = t => t * t * (3 - 2 * t);

  // Six legs: hip on the body, and where the foot rests. The origin is the centre of the body.
  const LEGS = [-1, 1].flatMap(s => [
    { s, hip: [s * 26, 10], home: [s * 64, 18] },
    { s, hip: [s * 26, 18], home: [s * 55, 33] },
    { s, hip: [s * 20, 24], home: [s * 37, 45] }
  ]);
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

  // A square body, square eyes on top, and two claws: one huge, one small, like a fiddler crab.
  const UNIT = 2, grid = v => Math.round(v / UNIT) * UNIT;
  const PALM = new Path2D('M-9 3C-5 11 8 11 12 2C17-9 14-24 2-32C5-21 3-14-2-10C-8-8-12-2-9 3Z');
  const FINGER = new Path2D('M-9 1C-17-6-17-20-6-29C-7-19-5-12 0-8C-1-3-4 1-9 1Z');
  const CLAWS = [{ s: -1, size: .95, rest: [-50, -6], up: [-46, -28] }, { s: 1, size: 1.65, rest: [60, -4], up: [56, -30] }];
  const art = pixels(118, 82, 42, 51, UNIT);

  /* pose: feet [{x, y, lift}], raise 0-1, open [left, right] 0-1, lookX, lookY, blink 0-1, bob, sway,
     reach 0-1 (the big claw swings over and points down at something on the right), jaw (how far it is open then, in radians) */
  const draw = (ctx, pose) => {
    const { feet, raise = 0, open = [.4, .4], lookX = 0, lookY = 0, blink = 0, bob = 0, sway = 0, reach = 0, jaw = 0 } = pose;
    const lift = grid(bob), part = (colours, paint) => art.part(INK, colours, paint);
    const line = (x, colour, width, points) => { x.strokeStyle = colour; x.lineWidth = width; x.lineCap = x.lineJoin = 'round'; x.beginPath(); points.forEach(p => x.lineTo(...p)); x.stroke(); };
    const rect = (x, colour, ...r) => { x.fillStyle = colour; x.fillRect(...r); };
    art.clear();

    LEGS.forEach((leg, i) => {
      const f = feet[i], s = leg.s, hip = [leg.hip[0], leg.hip[1] + lift], foot = [grid(f.x), grid(f.y - f.lift)];
      const knee = [grid(mix(hip[0], foot[0], .62) + s * 4), grid(mix(hip[1], foot[1], .2) - 10 - f.lift * .5)];
      part([LEG, DEEP, LIGHT], x => { // a thick upper leg, a shin that narrows to a point
        x.fillStyle = DEEP; x.beginPath(); x.moveTo(knee[0] - 4, knee[1]); x.lineTo(knee[0] + 4, knee[1]); x.lineTo(foot[0] + s * 2 + 1, foot[1]); x.lineTo(foot[0] + s * 2 - 1, foot[1]); x.fill();
        line(x, LEG, 7, [hip, knee]); rect(x, LIGHT, knee[0] - 2, knee[1] - 4, 4, 2);
      });
    });

    CLAWS.forEach(({ s, size, rest, up }, n) => {
      const over = n === 1 ? reach : 0, wrist = [mix(rest[0], up[0], raise), mix(rest[1], up[1], raise) + Math.sin(sway + n * 1.7) * 2];
      const x = grid(mix(wrist[0], 84, over)), y = grid(mix(wrist[1], -30, over) - Math.sin(over * Math.PI) * 14) + lift;
      part([BLUE, LIGHT], c => { line(c, BLUE, 9, [[s * 24, 8 + lift], [mix(x - s * 6, 52, over), mix(14, -32, over) + lift], [x, y - 4 * over]]); });
      const at = (c, turn) => { c.translate(x, y - 2); c.scale(s * size, size); c.rotate(mix(mix(.16, -.06, raise), Math.PI, over)); if (turn) { c.translate(-5, -3); c.rotate(-mix(open[n] * .7, jaw, over)); c.translate(5, 3); } };
      part([DEEP, LEG], c => { at(c, true); c.fillStyle = DEEP; c.fill(FINGER); c.clip(FINGER); line(c, LEG, 3.5, [[-13, -6], [-14, -14], [-9, -24]]); });
      part([BLUE, LIGHT, DEEP, PALE], c => {
        at(c); c.fillStyle = BLUE; c.fill(PALM); c.clip(PALM);
        line(c, DEEP, 4, [[-9, 5], [0, 10], [8, 8]]); line(c, LIGHT, 3.4, [[10, 1], [13, -9], [10, -20]]); line(c, PALE, 1.8, [[10.5, -8], [9.5, -15]]);
      });
    });

    part([BLUE, LIGHT, DEEP, PINK, WHITE, INK], x => {
      x.translate(0, lift);
      rect(x, BLUE, -30, -26, 60, 56); for (const [a, b] of [[-30, -26], [28, -26], [-30, 28], [28, 28]]) x.clearRect(a, b, 2, 2);
      rect(x, LIGHT, -28, -26, 56, 4); rect(x, LIGHT, -30, -24, 4, 20); rect(x, DEEP, -28, 24, 56, 6); rect(x, DEEP, 26, -18, 4, 44);
      rect(x, PINK, -24, 8, 8, 4); rect(x, PINK, 14, 8, 8, 4);
      rect(x, WHITE, -6, 8, 2, 4); rect(x, WHITE, -4, 12, 6, 2); rect(x, WHITE, 2, 8, 2, 4);
    });
    for (const e of [-22, 4]) part([WHITE, INK, PALE], x => { // square eyes sit over the top edge
      x.translate(e, lift);
      if (blink > .5) { rect(x, PALE, 0, -24, 16, 8); rect(x, INK, 2, -20, 12, 2); return; }
      rect(x, WHITE, 0, -38, 16, 22); rect(x, PALE, 0, -18, 16, 2);
      const px = 4 + grid(lookX * 4), py = -32 + grid(lookY * 4);
      rect(x, INK, px, py, 8, 12); rect(x, WHITE, px + 4, py + 2, 4, 4);
    });
    art.rim(WHITE);
    art.show(ctx);
  };

  /* ---------- Blocks to crush ---------- */
  // One block, 40 units wide, standing on (x, ground). damage runs from 0 to 2.
  const CRACKS = [[[18, 0, 4, 6], [14, 6, 6, 2], [12, 8, 4, 6], [20, 4, 6, 2]], [[8, 14, 6, 2], [6, 16, 4, 8], [26, 6, 4, 8], [28, 14, 6, 2], [32, 16, 4, 10], [10, 24, 2, 8], [24, 28, 2, 8], [20, 32, 4, 4]]];
  // squeeze 0-1 narrows it in the grip.
  const drawBlock = (ctx, x, ground, damage = 0, shake = 0, squeeze = 0) => {
    const thin = 1 - squeeze * .2, l = x + shake, t = ground - 40, r = (c, a, b, w, h) => { const p = grid((a - 20) * thin), q = grid((a + w - 20) * thin); ctx.fillStyle = c; ctx.fillRect(l + p, t + b, Math.max(UNIT, q - p), h); };
    r(WHITE, -4, -2, 48, 44); r(WHITE, -2, -4, 44, 48); r(INK, -2, 0, 44, 40); r(INK, 0, -2, 40, 44);
    r(BLUE, 0, 0, 40, 40); r(LIGHT, 0, 0, 40, 4); r(LIGHT, 0, 0, 4, 36); r(DEEP, 0, 34, 40, 6); r(DEEP, 36, 4, 4, 36); r(WHITE, 14, 14, 12, 12);
    CRACKS.slice(0, damage).flat().forEach(q => r(INK, ...q));
  };
  // Pieces of a broken block, age in seconds since it broke.
  const drawShards = (ctx, x, ground, age) => {
    if (age < 0 || age > 1.1) return;
    for (let i = 0; i < 18; i++) {
      const a = i * 2.399, v = 60 + i * 37 % 90, s = 4 + i % 3 * 2, px = x + Math.cos(a) * 12 + Math.cos(a) * v * age, drop = ground - 22 + Math.sin(a) * 10 - (90 + i * 53 % 110) * age + 330 * age * age;
      if (age > .75 && i % 2) continue;
      const gx = grid(px), gy = grid(Math.min(drop, ground - s));
      ctx.fillStyle = INK; ctx.fillRect(gx - 2, gy - 2, s + 4, s + 4); ctx.fillStyle = [BLUE, LIGHT, DEEP, WHITE][i % 4]; ctx.fillRect(gx, gy, s, s);
    }
  };
  const HITS = 3, JAW_OPEN = 1, JAW_TIGHT = .72, gripped = p => p < .5 ? smooth(p / .5) : p < .8 ? 1 : 1 - smooth((p - .8) / .2), fields = [];
  const field = el => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); let blocks = [], rebuild = 0, unit = 1;
    c.style.cssText = 'display:block;width:100%;max-width:none;pointer-events:none'; el.setAttribute('aria-hidden', 'true'); el.replaceChildren(c);
    const paint = (dt = 0) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
      const k = unit * (devicePixelRatio || 1); x.setTransform(k, 0, 0, k, 0, 0);
      for (const b of blocks) {
        b.age += dt; b.shake = Math.max(0, b.shake - dt);
        if (b.hp > 0) drawBlock(x, b.x, 140 - (b.age < .35 ? grid(90 * (1 - b.age / .35) ** 2) : 0), HITS - b.hp, b.shake > 0 ? (Math.floor(b.shake * 40) % 2 ? 2 : -2) : 0, b.squeeze); else drawShards(x, b.x, 140, b.age);
      }
      if (dt && blocks.length && blocks.every(b => b.hp < 1)) { rebuild += dt; if (rebuild > 6) { rebuild = 0; blocks.forEach((b, i) => { b.hp = HITS; b.squeeze = 0; b.age = -i * .12; }); } }
    };
    const lay = () => {
      const w = el.clientWidth; if (!w) return;
      const dpr = devicePixelRatio || 1; unit = scale(); c.width = Math.round(w * dpr); c.height = Math.round(146 * unit * dpr); c.style.height = 146 * unit + 'px';
      const wide = w / unit, n = Math.max(1, Math.min(+el.dataset.crabBlocks || 5, Math.floor((wide - 130) / 70)));
      if (blocks.length !== n) blocks = Array.from({ length: n }, () => ({ hp: HITS, age: 9, shake: 0, squeeze: 0 }));
      blocks.forEach((b, i) => { b.x = grid(n > 1 ? 150 + (wide - 190) * i / (n - 1) : wide / 2 + 40); }); paint();
    };
    new ResizeObserver(lay).observe(el); lay();
    return { paint, get blocks() { return blocks; }, spot: b => { const r = c.getBoundingClientRect(); return [r.left + (b.x - 94) * unit, r.top + (140 - 46) * unit]; } };
  };

  /* ---------- Roaming ---------- */
  const SIZE = 304;
  const scale = () => { const d = Math.min(3, devicePixelRatio || 1); return Math.max(1, Math.round(UNIT * (innerWidth < 640 ? .7 : 1) * d)) / (UNIT * d); }; // whole device pixels
  let canvas, ctx, raf, last, dpr, size, crab;
  const pointer = { x: -999, y: -999 };
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');

  const spawn = () => {
    const x = innerWidth * .62, y = innerHeight * .7;
    return { x, y, vx: 0, vy: 0, tx: x, ty: y, mood: 'rest', timer: .8, time: 0, reach: 0, jaw: .9, raise: 0, open: [.3, .3], lookX: 0, lookY: 0, blink: 0, nextBlink: 2,
      feet: LEGS.map(l => ({ x: x + l.home[0], y: y + l.home[1], lift: 0, t: 1 })) };
  };
  const room = () => [75 * size, innerWidth - 75 * size, 80 * size, innerHeight - 60 * size];
  const wander = c => {
    const [x0, x1, y0, y1] = room(), far = Math.random() < .35;
    c.tx = far ? mix(x0, x1, Math.random()) : c.x + (Math.random() - .5) * 560;
    c.ty = far ? mix(y0, y1, Math.random()) : c.y + (Math.random() - .5) * 360;
    c.mood = 'walk'; c.timer = 9;
  };

  const step = (c, dt) => {
    const [x0, x1, y0, y1] = room();
    c.time += dt; c.timer -= dt;
    const px = c.x - pointer.x, py = c.y - pointer.y, gap = Math.hypot(px, py) || 1;
    if (gap < 125 && c.mood !== 'flee') {
      // Run from the pointer. If a wall is in the way, slip past along it.
      let ax = px / gap, ay = py / gap;
      if (c.x + ax * 200 < x0 || c.x + ax * 200 > x1) ax = -ax * .4;
      if (c.y + ay * 160 < y0 || c.y + ay * 160 > y1) ay = -ay * .4;
      c.tx = c.x + ax * 320; c.ty = c.y + ay * 260; c.mood = 'flee'; c.timer = 1.6;
    }
    // Look for a block to break. Its place is read every frame, because the page may scroll.
    const standing = b => b.hp > 0 && b.age > .4, inside = ([a, b]) => a > x0 - 20 && a < x1 + 20 && b > y0 && b < y1 + 30;
    if (c.prey && c.mood !== 'pinch') c.prey.b.squeeze = 0;
    if (c.prey && (!standing(c.prey.b) || !inside(c.prey.f.spot(c.prey.b)))) { c.prey = null; if (c.mood === 'hunt' || c.mood === 'pinch') { c.mood = 'rest'; c.timer = .7; } }
    if (!c.prey && c.mood !== 'flee' && c.mood !== 'snap' && (c.mood !== 'rest' || c.timer < .05)) {
      let best = 1e9;
      for (const f of fields) for (const b of f.blocks) if (standing(b)) { const q = f.spot(b), d = Math.hypot(q[0] - c.x, q[1] - c.y); if (d < best && inside(q)) { best = d; c.prey = { f, b }; } }
      if (c.prey) { c.mood = 'hunt'; c.timer = 12; }
    }
    if (c.prey && c.mood !== 'flee') {
      [c.tx, c.ty] = c.prey.f.spot(c.prey.b);
      const there = Math.hypot(c.tx - c.x, c.ty - c.y) < 7;
      if (c.mood !== 'pinch' && there) { c.mood = 'pinch'; c.bite = 0; c.bitten = false; }
      else if (c.mood === 'pinch' && !there) c.mood = 'hunt';
      else if (c.mood !== 'pinch') { c.mood = 'hunt'; c.timer = 12; }
    }
    // Swing the claw over the block, then squeeze three times. Each squeeze is tighter and cracks it further.
    c.reach = clamp(c.reach + (c.mood === 'pinch' ? dt / .5 : -dt / .4), 0, 1);
    if (c.mood === 'pinch') {
      c.timer = 1; let want = JAW_OPEN;
      if (c.reach >= 1) {
        c.bite += dt / .62;
        const b = c.prey.b, done = HITS - b.hp, hold = c.bitten ? done - 1 : done, press = gripped(c.bite);
        want = mix(JAW_OPEN, JAW_TIGHT - hold * .07, press); b.squeeze = press * (.4 + hold * .3);
        if (c.bite > .5 && !c.bitten) { c.bitten = true; b.hp--; if (b.hp < 1) { b.age = 0; want = 0; } else b.shake = .2; }
        if (c.bite >= 1) { c.bite = 0; c.bitten = false; }
      }
      c.jaw = want;
    } else if (c.reach <= 0) c.jaw = JAW_OPEN; else c.jaw = Math.max(0, c.jaw - dt * 6);
    c.tx = clamp(c.tx, x0 - (c.prey ? 20 : 0), Math.max(x0, x1)); c.ty = clamp(c.ty, y0, Math.max(y0, y1) + (c.prey ? 30 : 0));
    const dx = c.tx - c.x, dy = c.ty - c.y, away = Math.hypot(dx, dy), going = c.mood === 'walk' || c.mood === 'flee' || c.mood === 'hunt';
    if (going && c.mood !== 'hunt' && (away < 8 || c.timer < 0)) {
      c.mood = Math.random() < .45 ? 'snap' : 'rest'; c.timer = c.mood === 'snap' ? 2.1 : .5 + Math.random() * 1.8;
    } else if (!going && c.timer < 0) wander(c);

    const top = c.mood === 'flee' ? 230 : c.mood === 'hunt' ? 130 : 78, want = going ? Math.min(top, away * 2.5 + 6) : 0, ease = 1 - Math.exp(-dt * 6);
    c.vx += ((away ? dx / away : 0) * want - c.vx) * ease; c.vy += ((away ? dy / away : 0) * want - c.vy) * ease;
    c.x += c.vx * dt; c.y += c.vy * dt;
    const speed = Math.hypot(c.vx, c.vy);

    // Feet stay planted until the body has moved too far, then swing to a point ahead. Two groups of three take turns.
    const busy = [0, 1].map(g => c.feet.some((f, i) => i % 2 === g && f.t < 1));
    c.feet.forEach((f, i) => {
      const hx = c.x + LEGS[i].home[0] * size, hy = c.y + LEGS[i].home[1] * size, off = Math.hypot(f.x - hx, f.y - hy);
      if (f.t >= 1 && !busy[1 - i % 2] && off > (speed > 8 ? 11 : 3) * size) { f.t = 0; f.fx = f.x; f.fy = f.y; busy[i % 2] = true; }
      if (f.t < 1) {
        f.t = Math.min(1, f.t + dt / clamp(15 / (speed + 1), .085, .2));
        const k = smooth(f.t), lead = .13;
        f.x = mix(f.fx, hx + c.vx * lead, k); f.y = mix(f.fy, hy + c.vy * lead, k); f.lift = Math.sin(f.t * Math.PI) * 8;
      } else f.lift = 0;
      const reach = Math.hypot(f.x - hx, f.y - hy), most = 26 * size; // never let a leg stretch out of shape
      if (reach > most) { f.x = hx + (f.x - hx) / reach * most; f.y = hy + (f.y - hy) / reach * most; }
    });

    const soft = r => 1 - Math.exp(-dt * r);
    c.raise += ((c.mood === 'snap' ? 1 : c.mood === 'flee' ? .75 : 0) - c.raise) * soft(7);
    [0, 1].forEach(n => {
      const idle = .32 + .2 * Math.sin(c.time * 1.7 + n * 2.1);
      const goal = c.mood === 'snap' ? .5 + .5 * Math.cos(c.time * 9 + n * Math.PI * .5) : c.mood === 'flee' ? .95 : idle;
      c.open[n] += (goal - c.open[n]) * soft(16);
    });
    const near = gap < 320, gx = near ? -px / gap : going && away > 8 ? dx / away : Math.sin(c.time * .9), gy = near ? -py / gap : going && away > 8 ? dy / away : .1;
    c.lookX += (gx - c.lookX) * soft(8); c.lookY += (gy - c.lookY) * soft(8);
    c.nextBlink -= dt; if (c.nextBlink < -.16) c.nextBlink = 1.6 + Math.random() * 3;
    c.blink = c.nextBlink < 0 ? Math.sin(clamp(-c.nextBlink / .16, 0, 1) * Math.PI) : 0;
  };

  const render = c => {
    // Move in steps of one drawn pixel, so planted feet do not shimmer.
    const box = SIZE * size, one = UNIT * size, bx = Math.round(c.x / one) * one, by = Math.round(c.y / one) * one;
    canvas.style.transform = `translate(${bx - box / 2}px,${by - box / 2}px)`;
    ctx.setTransform(dpr * size, 0, 0, dpr * size, canvas.width / 2, canvas.height / 2);
    ctx.clearRect(-SIZE, -SIZE, SIZE * 2, SIZE * 2);
    const speed = Math.min(1, Math.hypot(c.vx, c.vy) / 80);
    draw(ctx, { feet: c.feet.map(f => ({ x: (f.x - bx) / size, y: (f.y - by) / size, lift: f.lift })), raise: c.raise, open: c.open, lookX: c.lookX, lookY: c.lookY, blink: c.blink,
      bob: Math.sin(c.time * 2.4) * .6 + Math.sin(c.time * 17) * 1.8 * speed, sway: c.time * 2.2, reach: smooth(c.reach), jaw: c.jaw });
  };
  const fit = () => {
    if (!canvas) return;
    dpr = Math.min(3, devicePixelRatio || 1); size = scale();
    canvas.width = canvas.height = Math.round(SIZE * size * dpr); canvas.style.width = canvas.style.height = SIZE * size + 'px';
    if (crab && !raf) { const [, x1, , y1] = room(); crab.x = x1; crab.y = y1; crab.feet = LEGS.map(l => ({ x: x1 + l.home[0] * size, y: y1 + l.home[1] * size, lift: 0, t: 1 })); render(crab); }
  };
  const loop = now => {
    const dt = Math.min(.04, (now - (last ?? now)) / 1000); last = now;
    step(crab, dt); render(crab); for (const f of fields) f.paint(dt); raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (canvas) return;
    canvas = document.createElement('canvas'); canvas.className = 'mascot-crab'; canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;left:0;top:0;z-index:50;pointer-events:none;max-width:none;will-change:transform';
    document.body.append(canvas); ctx = canvas.getContext('2d');
    fit(); crab = spawn();
    if (quiet.matches) return fit();
    last = undefined; raf = requestAnimationFrame(loop);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; canvas?.remove(); canvas = crab = null; };

  addEventListener('resize', fit);
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { pointer.x = e.clientX; pointer.y = e.clientY; } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });
  quiet.addEventListener('change', () => { if (canvas) { stop(); start(); } });

  window.Crab = { start, stop, draw, drawBlock, drawShards, LEGS, get running() { return !!canvas; }, get state() { return crab; } };
  const ready = () => { document.querySelectorAll('[data-crab-blocks]').forEach(el => fields.push(field(el))); if (!new URLSearchParams(location.search).has('still')) start(); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ready) : ready();
})();
