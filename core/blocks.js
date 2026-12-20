/* Blockset runtime. No dependencies, no build.
   Load it in <head> right after the stylesheets, without defer, so a page intro covers the first paint. */
(() => {
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still');
  const VIBES = ['ledger', 'midnight', 'blueprint', 'receipt', 'arcade', 'cloud'];
  const css = name => getComputedStyle(root).getPropertyValue(name).trim();
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const hex = n => Array.from({ length: n }, () => (Math.random() * 16 | 0).toString(16)).join('');

  const setVibe = v => { if (VIBES.includes(v)) root.dataset.vibe = v; };
  setVibe(query.get('vibe'));

  // Fonts load without blocking the first paint. Replace with self-hosted files in production if you prefer.
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&family=DM+Mono:wght@400;500&family=Figtree:wght@400..800&family=Geist+Mono:wght@400..600&family=Geist:wght@400..700&family=Pixelify+Sans:wght@500..700&family=Schibsted+Grotesk:wght@400..700&display=swap';
  document.head.append(fonts);

  /* ---------- Fields: animated canvases made of cells ---------- */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
  // Land on a 120x60 grid, 3 degrees per cell, four cells per hex digit. Made by docs/landmask.py.
  const LAND = '00000000000000000000000000000000000000000000000000000000000000000003f0ffe0000000000000000000000007e7fffc006000000000000000000003c3fffc000000001f00000000000701807ff80000018fffffc00003ff87b8703ff0000c001fffffff8007ffffff9e3fc0007f9fffffffffff0fffffff0e1e0e00efffffffffffff07fffff8300c0003dffffffffffffe0183fff83e000003cffffffffffcf00200ffff3f0000309fffffffffe0c000007fffff800077ffffffffffd08000003fffff00001ffffffffffff00000003ffffe00001fffffffffffc00000003ffffc00007ffc7bffffff900000001ffff0000078fffbfffffe300000001fffe000007017fffffff6200000000fffc000003f00fffffff2c000000007ff8000007ffcfffffff00000000007f8800000fffffffffff00000000003f0000001fffffefffff00000000000f0000001ffffff1fffc0000000000072300003fffffe0f9f0000000000001e000003fffffc0f1f08000000000007000003ffffe0060f080000000000019f0001fffff8040f040000000000007fc000fffff80004040000000000003fe00073fff00006300000000000003fe00001ffe0000ee80000000000007ff80001ffc0000668c000000000007ffe0000ffc0000200f000000000007fff8000ffc00000803800000000003fff0000ffc00000000000000000003ffe0000ff88000000d000000000000ffe0000ff98000003f000000000000ffe0000ff3000001ff800000000000ffc0000ff3000003ffc00000000000ff800007f0000003ffe00000000000ff000007e0000003ffe00000000000fe000003c0000003ffe00000000000fc0000030000000187c00000000000f80000000000000003806000000001e00000000000000000006000000001c00000000000000000008000000001c00000000000000000000000000001800000000000000000000000000000c00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000300000001fffffffff800000000000700001fffffffffffffc0000007ffff0003fffffffffffffffc07fffffffffffffffffffffffffffeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';
  const land = (lon, lat) => {
    const x = Math.floor(((lon + 540) % 360) / 3), y = Math.min(59, Math.floor((90 - lat) / 3)), i = y * 120 + x;
    return parseInt(LAND[i >> 2], 16) >> (3 - (i & 3)) & 1;
  };
  const CITIES = [[-74, 41], [-47, -23], [0, 51], [3, 6], [55, 25], [73, 19], [107, -6], [140, 36], [151, -34], [-122, 38], [37, -1], [-99, 19]];

  // Each mode returns a palette index: 0 empty, 1 soft, 2 mid, 3 ink, 4 accent, 5 pop, 6 a small ink dot.
  const MODES = {
    tide: (w, h) => (x, y, t) => {
      const u = x / w, top = .42 + .13 * Math.sin(u * 5 + t * .7) + .06 * Math.sin(u * 13 - t * 1.1);
      const d = y / h - top, k = dither(x, y);
      if (d < 0) return d > -.14 && k > .72 + d * -2 ? 1 : 0;
      if (d < .05) return k > .5 ? 5 : 4;
      const swell = .12 * Math.sin(u * 9 + y * .35 + t);
      const v = d * 1.9 + swell;
      return v > k * .9 + .1 ? 3 : k > .85 ? 2 : 4;
    },
    orb: (w, h) => (x, y, t) => {
      const r = Math.min(w, h) * .44, dx = (x - w / 2 + .5) / r, dy = (y - h / 2 + .5) / r, q = dx * dx + dy * dy, k = dither(x, y);
      if (q > 1) return q < 1.5 && k > .55 + (q - 1) ? 1 : 0;
      const z = Math.sqrt(1 - q), a = t * .5;
      const light = dx * Math.cos(a) * .75 - dy * .5 + z * (.35 + .4 * Math.sin(a));
      return light > .75 + k * .2 ? 5 : light > k * .8 ? 4 : light > k * .5 - .45 ? 2 : 3;
    },
    // The Earth in blocks. Transfers hop between cities; data-route="lon,lat;lon,lat" shows one route and turns to it.
    globe: (w, h, canvas) => {
      const R = Math.min(w, h) / 2 - .5, rad = Math.PI / 180, T = 16 * rad, cos = Math.cos, sin = Math.sin;
      const cells = new Float32Array(w * h * 2).fill(999), lit = new Map();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const a = (x + .5 - w / 2) / R, b = (h / 2 - y - .5) / R, q = a * a + b * b;
        if (q > 1) continue;
        const z = Math.sqrt(1 - q);
        cells[(y * w + x) * 2] = Math.atan2(a, z * cos(T) - b * sin(T)) / rad;
        cells[(y * w + x) * 2 + 1] = Math.asin(b * cos(T) + z * sin(T)) / rad;
      }
      const wrap = d => ((d + 540) % 360 + 360) % 360 - 180;
      const vec = ([lon, lat]) => [cos(lat * rad) * sin(lon * rad), sin(lat * rad), cos(lat * rad) * cos(lon * rad)];
      const between = (a, b, p) => { // a point on the great circle, as [lon, lat]
        const u = vec(a), v = vec(b), o = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) || 1e-6;
        const m = u.map((n, i) => (n * sin((1 - p) * o) + v[i] * sin(p * o)) / sin(o));
        return [Math.atan2(m[0], m[2]) / rad, Math.asin(Math.max(-1, Math.min(1, m[1]))) / rad];
      };
      const route = () => canvas.dataset.route?.split(';').map(p => p.split(',').map(Number));
      const middle = r => between(r[0], r[1], .5)[0];
      let centre = route() ? middle(route()) : 12, at = -1;
      const light = (p, c) => {
        const [x, y, z] = vec([p[0] - centre, p[1]]), b = y * cos(T) - z * sin(T);
        if (y * sin(T) + z * cos(T) > 0) lit.set(Math.floor(h / 2 - b * R) * w + Math.floor(w / 2 + x * R), c);
      };
      const frame = t => {
        const r = route(), step = Math.round(t / .09);
        centre += r ? wrap(middle(r) - centre) * (calm ? 1 : .14) : -1.6;
        lit.clear();
        if (r) {
          for (let i = 0; i <= 60; i++) light(between(r[0], r[1], i / 60), (i / 60 * 12 - step * .5 % 12 + 12) % 12 < 8 || calm ? 4 : 5);
          light(r[0], 5); light(r[1], 5);
        } else for (let n = 0; n < 4; n++) {
          const turn = Math.floor((step + n * 9) / 36), p = (step + n * 9) % 36 / 30, a = CITIES[(turn * 5 + n * 3) % 12], b = CITIES[(turn * 5 + n * 3 + 4) % 12];
          for (let i = 0; i < 10; i++) if (p - i * .018 > 0) light(between(a, b, Math.min(1, p - i * .018)), 4);
        }
      };
      return (x, y, t) => {
        if (t !== at) { frame(t); at = t; }
        const i = y * w + x, lon = cells[i * 2];
        if (lon === 999) return 0;
        return lit.get(i) || (land(lon + centre, cells[i * 2 + 1]) ? 3 : 6);
      };
    },
    rain: w => {
      const cols = Array.from({ length: w }, () => [Math.random() * 60, 4 + Math.random() * 7, 8 + Math.random() * 14]);
      return (x, y, t, h) => {
        const [o, s, len] = cols[x], head = (o + t * s) % (h + len), d = head - y;
        return d < 0 || d > len ? 0 : d < 1 ? 4 : d / len < dither(x, y) * .7 ? 3 : d / len < dither(x, y) ? 2 : 1;
      };
    },
    life: (w, h) => {
      let a, gen = 0, at = -1;
      const seed = () => { a = Uint8Array.from({ length: w * h }, () => Math.random() < .3 ? 1 : 0); gen = 0; };
      const step = () => {
        const b = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          let n = 0;
          for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) n += a[(y + j + h) % h * w + (x + i + w) % w] ? 1 : 0;
          const old = a[y * w + x];
          b[y * w + x] = old ? (n === 2 || n === 3 ? Math.min(old + 1, 9) : 0) : n === 3 ? 1 : 0;
        }
        a = b; if (++gen > 260) seed();
      };
      seed(); for (let i = 0; i < 12; i++) step();
      return (x, y, t) => {
        if (t !== at) { if (at >= 0) step(); at = t; }
        const v = a[y * w + x];
        return v === 0 ? 0 : v === 1 ? 4 : v > 8 ? 2 : 3;
      };
    }
  };

  const field = canvas => {
    const ctx = canvas.getContext('2d');
    let w, h, size, gap, at, colours, seen = true, last = 0, time = 7;
    const paint = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = at(x, y, time, h);
        if (c === 6) { const d = Math.max(1, size / 8 | 0), o = (size - d) / 2 | 0; ctx.fillStyle = colours[3]; ctx.fillRect(x * size + o, y * size + o, d, d); }
        else if (c) { ctx.fillStyle = colours[c]; ctx.fillRect(x * size, y * size, size - gap, size - gap); }
      }
    };
    const setup = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      size = +canvas.dataset.cell || 12;
      canvas.width = box.width; canvas.height = box.height;
      gap = +(canvas.dataset.gap ?? (canvas.dataset.field === 'globe' ? 1 : 0));
      const round = canvas.dataset.field === 'globe' ? Math.floor : Math.ceil; // keep the globe's edge whole
      w = round(box.width / size); h = round(box.height / size);
      colours = [0, css('--soft'), css('--mid'), css('--deep') || css('--ink'), css('--accent'), css('--pop')];
      at = (MODES[canvas.dataset.field] || MODES.tide)(w, h, canvas);
      paint();
    };
    new ResizeObserver(setup).observe(canvas);
    new MutationObserver(setup).observe(root, { attributeFilter: ['data-vibe'] });
    if (calm) new MutationObserver(setup).observe(canvas, { attributeFilter: ['data-route'] });
    if (calm) return;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
    const loop = now => {
      if (seen && at && now - last > 90) { time += .09; last = now; paint(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  /* ---------- Intros: full-page loading transitions ---------- */
  const INTROS = {
    // Cells vanish at random.
    dissolve: s => { const r = Float32Array.from({ length: s.w * s.h }, Math.random);
      return (x, y, p) => { const d = r[y * s.w + x] - p * 1.15 + .1; return d < 0 ? null : d < .06 ? s.accent : d < .14 ? s.ink : s.bg; }; },
    // A wall of blocks is laid from the bottom, then clears the same way.
    mine: s => { const r = Float32Array.from({ length: s.w * s.h }, Math.random);
      return (x, y, p) => { const row = (s.h - y) / s.h * .8 + r[y * s.w + x] * .2, a = p * 2;
        return a < row ? s.bg : a - 1 > row ? null : r[y * s.w + x] > .88 ? s.accent : r[y * s.w + x] > .6 ? s.mid : s.ink; }; },
    // Columns lift one after another.
    shutter: s => (x, y, p) => { const edge = s.h * (1.1 - Math.max(0, p * 1.9 - x / s.w * .8));
      return y > edge ? null : y > edge - 2 ? s.accent : s.ink; },
    // A hash resolves into your text, then the page splits open.
    hash: s => (x, y, p) => { const open = Math.max(0, p - .65) / .35 * .55;
      const d = Math.abs(y + .5 - s.h / 2) / s.h; return d < open ? null : d < open + 1.5 / s.h && open ? s.accent : s.bg; }
  };
  const intro = (type = 'dissolve', { text = 'loading', duration = 1400 } = {}) => new Promise(done => {
    if (calm || !INTROS[type]) return done();
    const c = document.createElement('canvas'), ctx = c.getContext('2d'), cell = Math.max(24, innerWidth / 48 | 0);
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;z-index:9999;pointer-events:none';
    c.width = innerWidth; c.height = innerHeight;
    const s = { w: Math.ceil(c.width / cell), h: Math.ceil(c.height / cell), bg: css('--bg'), ink: css('--ink'), mid: css('--mid'), accent: css('--accent') };
    const at = INTROS[type](s), mono = css('--mono') || 'monospace';
    root.append(c);
    let start;
    const draw = now => {
      start ??= now;
      const p = (now - start) / duration;
      if (p >= 1) { c.remove(); return done(); }
      ctx.clearRect(0, 0, c.width, c.height);
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
        const f = at(x, y, p); if (f) { ctx.fillStyle = f; ctx.fillRect(x * cell, y * cell, cell, cell); }
      }
      if (type === 'hash' && p < .65) {
        const n = Math.floor(p / .55 * text.length);
        ctx.fillStyle = s.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `500 ${Math.min(56, c.width / (text.length + 2) * 1.4)}px ${mono}`;
        ctx.fillText(text.slice(0, n) + hex(Math.max(0, text.length - n)), c.width / 2, c.height / 2);
      }
      requestAnimationFrame(draw);
    };
    draw(performance.now());
  });
  if (root.dataset.intro) intro(root.dataset.intro, { text: root.dataset.introText });

  /* ---------- Small things ---------- */
  const toast = (text, state = 'ok', ms = 4000) => {
    let box = document.querySelector('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); }
    const t = document.createElement('div');
    t.className = 'toast panel'; t.dataset.state = state; t.textContent = text; box.append(t);
    if (ms) setTimeout(() => t.remove(), ms);
    return t;
  };
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); toast('Copied'); }
    catch { toast('Copy was blocked. Select the text instead.', 'bad'); }
  };
  const scramble = el => {
    const text = el.dataset.scramble || el.textContent;
    el.textContent = text; if (calm) return;
    let n = 0;
    setInterval(() => { n = (n + 1) % (text.length + 14); el.textContent = text.slice(0, n) + (n < text.length ? hex(text.length - n) : ''); }, 90);
  };

  // Hold a button for a moment to confirm. Fires "blocks:held" on the button. Enter and Space work too.
  const hold = b => {
    const ms = +b.dataset.hold || 1100; let from = 0, raf = 0;
    const set = p => { b.style.setProperty('--p', p * 100 + '%'); b.toggleAttribute('data-far', p > .55); };
    const run = now => { const p = Math.min(1, (now - from) / ms); set(Math.ceil(p * 16) / 16); if (p < 1) raf = requestAnimationFrame(run); else { raf = 0; b.dispatchEvent(new CustomEvent('blocks:held', { bubbles: true })); setTimeout(() => set(0), 500); } };
    const down = () => { if (raf || b.disabled) return; from = performance.now(); raf = requestAnimationFrame(run); };
    const up = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; set(0); } };
    b.addEventListener('pointerdown', e => { if (e.button === 0) down(); });
    for (const n of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(n, up);
    b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); down(); } });
    b.addEventListener('keyup', up); b.addEventListener('contextmenu', e => e.preventDefault());
  };

  /* ---------- Base: connect a wallet, read the block number ---------- */
  const BASE = { chainId: '0x2105', chainName: 'Base', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: ['https://mainnet.base.org'], blockExplorerUrls: ['https://basescan.org'] };
  const short = a => a.slice(0, 6) + '…' + a.slice(-4);
  // Asks for an address and the Base network. Never requests a signature or a transaction.
  const connect = async () => {
    const eth = window.ethereum;
    if (!eth) { toast('No wallet found in this browser', 'bad'); return null; }
    try {
      const [account] = await eth.request({ method: 'eth_requestAccounts' });
      try { await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: BASE.chainId }] }); }
      catch (e) { if (e.code !== 4902) throw e; await eth.request({ method: 'wallet_addEthereumChain', params: [BASE] }); }
      return account || null;
    } catch (e) { toast(e.code === 4001 ? 'Request declined in the wallet' : 'Could not connect to the wallet', 'bad'); return null; }
  };
  const blockNumber = async () => {
    const r = await fetch(BASE.rpcUrls[0], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }) });
    return parseInt((await r.json()).result, 16);
  };

  addEventListener('DOMContentLoaded', () => {
    $$('canvas[data-field]').forEach(field);
    $$('[data-scramble]').forEach(scramble);
    $$('[data-hold]').forEach(hold);
    $$('[data-block]').forEach(async el => { try { const n = await blockNumber(); if (n) el.textContent = 'Base block ' + n.toLocaleString('en-US'); } catch { /* keep the fallback text */ } });
    document.addEventListener('click', async e => {
      const c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy);
      const b = e.target.closest('[data-connect]');
      if (b) { const a = await connect(); if (a) { $$('[data-connect]').forEach(x => { x.textContent = short(a); }); dispatchEvent(new CustomEvent('blocks:connected', { detail: a })); } }
    });
  });

  window.Blocks = { VIBES, setVibe, intro, field, toast, copy, scramble, connect, blockNumber, short, BASE };
})();
