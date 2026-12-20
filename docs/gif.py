"""Turns a transparent screenshot of docs/frames.html into assets/NAME.gif, NAME-white.gif and NAME.png. Needs Pillow.

chrome --headless=new --hide-scrollbars --default-background-color=00000000 --window-size=4200,2880 --screenshot=sheet.png "http://localhost:3000/docs/frames.html?still&who=crab"
python docs/gif.py crab sheet.png
Window heights: crab 2880, crush 3600 (name it crab-crush), builder 4320, cast 3600, whale 8640.
"""
import os, sys
from PIL import Image

COLS, W, H = 10, 420, 360
name = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
sheet = Image.open(sys.argv[2]).convert("RGBA")
assert sheet.width == W * COLS and sheet.height % H == 0, sheet.size
frames = [sheet.crop((n % COLS * W, n // COLS * H, n % COLS * W + W, n // COLS * H + H)) for n in range(sheet.height // H * COLS)]
still = frames[0] if frames[0].getbbox() else frames[len(frames) // 4]  # the whale starts off the page
still.save(os.path.join(out, name + ".png"), optimize=True)

white = [Image.alpha_composite(Image.new("RGBA", f.size, "white"), f).convert("RGB") for f in frames]
picks = white[::len(white) // 6]
strip = Image.new("RGB", (W, H * len(picks)))
for i, f in enumerate(picks): strip.paste(f, (0, i * H))
palette = strip.quantize(127, dither=Image.Dither.NONE)
values = palette.getpalette()
best = max(range(127), key=lambda i: sum(values[i * 3:i * 3 + 3]))
values[best * 3:best * 3 + 3] = [255, 255, 255]  # keep the ground pure white
palette.putpalette(values)
flat = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in white]
for f, p in zip(white, flat): p.paste(best, mask=f.convert("L").point(lambda v: 255 if v > 253 else 0))
flat[0].save(os.path.join(out, name + "-white.gif"), save_all=True, append_images=flat[1:], duration=40, loop=0)

clear = []
for f, p in zip(frames, flat):
    p = p.copy(); p.paste(255, mask=f.getchannel("A").point(lambda a: 255 if a < 128 else 0)); clear.append(p)
clear[0].save(os.path.join(out, name + ".gif"), save_all=True, append_images=clear[1:], duration=40, loop=0, transparency=255, disposal=2, optimize=False)
print(name, len(frames), "frames")
