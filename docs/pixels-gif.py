"""Draws assets/pixel-loaders.gif from core/pixels.js. Needs Node.js and Pillow.   python docs/pixels-gif.py"""
import json, os, subprocess
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
NODE = """
globalThis.window = globalThis; globalThis.document = { readyState: 'complete', querySelectorAll: () => [] };
require(process.argv[1]);
const out = {}; for (const [n, f] of Object.entries(Pixels.SCENES)) out[n] = Array.from({ length: 72 }, (_, k) => { const r = []; f((c, x, y, w, h) => r.push([c, x, y, w, h]), k / 15); return r; });
console.log(JSON.stringify(out));
"""
scenes = json.loads(subprocess.run(["node", "-e", NODE, os.path.abspath(os.path.join(ROOT, "core", "pixels.js"))], capture_output=True, check=True, encoding="utf-8").stdout)
COLOURS = {"a": "#0000ff", "i": "#0b0c0e", "s": "#e2e3de", "m": "#b9bac2", "p": "#ffc928", "w": "#ffffff", "l": "#6d8bff"}
W, H, PAD, COLS, SCALE = 60, 40, 6, 3, 4
cw, ch, names = W + PAD * 2, H + PAD * 2, list(scenes)
frames = []
for k in range(72):
    sheet = Image.new("RGB", (cw * COLS, ch * 3), "white")
    for n, name in enumerate(names):
        cell = Image.new("RGB", (W, H), "white"); pen = ImageDraw.Draw(cell)
        for c, x, y, w, h in scenes[name][k]:
            if w > 0 and h > 0: pen.rectangle([x, y, x + w - 1, y + h - 1], fill=COLOURS[c])
        sheet.paste(cell, (n % COLS * cw + PAD, n // COLS * ch + PAD))
    frames.append(sheet.resize((sheet.width * SCALE, sheet.height * SCALE), Image.NEAREST).quantize(16, dither=Image.Dither.NONE))
frames[0].save(os.path.join(ROOT, "assets", "pixel-loaders.gif"), save_all=True, append_images=frames[1:], duration=67, loop=0)
print(", ".join(names))
