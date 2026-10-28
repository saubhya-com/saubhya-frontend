#!/usr/bin/env python3
"""Oct 27 shoot kurtis (site collection replaced 2026-10-28) -> the same hq/ + thumbs/ files make_images.py makes.
Masters: ~/Documents/Saubhya/site_stills_1027/masters/, pulled with tools/still.py (Apple HDR->SDR colour) from ~/Downloads:
  magenta-floral IMG_5218 @ 18.6   ivory-notch IMG_5216 @ 186.3   royal-blue-gold IMG_5218 @ 125.95  black-gold IMG_5218 @ 182.0
  ivory-tonal IMG_5218 @ 229.6     plum-star IMG_5220 @ 22.0       lavender-floral IMG_5224 @ 67.5     navy-bloom IMG_5226 @ 11.0
  mint-green IMG_5228 @ 7.0        ivory-rose IMG_5229 @ 49.0      red-paisley IMG_5227 @ 80.0         red-yoke IMG_5225 @ 39.6
Picked from silent moments (closed mouth) at 4-6 fps and checked by eye; most of the shoot is talking takes with the hand mic,
so a mic stays in frame where no mic-free front frame exists. plum-star and navy-bloom come from headless tripod fit clips:
no face, so the crop is the frame's centre 2:3 from just below the chin (NECK). Same 2:3 head-to-hem crop as stills_1014.py otherwise.
Run: tools/stills_1027.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1027/masters").expanduser()
NECK = {"plum-star-kurti": 150, "navy-bloom-kurti": 250}   # headless fit clips: start the crop below the chin (px)
NAMES = ["magenta-floral-kurti", "ivory-notch-kurti", "royal-blue-gold-kurti", "black-gold-kurti", "ivory-tonal-kurti", "plum-star-kurti",
         "lavender-floral-kurti", "navy-bloom-kurti", "mint-green-kurti", "ivory-rose-kurti", "red-paisley-kurti", "red-yoke-kurti"]
for line in subprocess.run([str(ROOT / "tools/faces"), *(str(SRC / f"{n}.png") for n in NAMES)], capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, *rest = line.split()
    name = pathlib.Path(path).stem
    im = Image.open(path).convert("RGB"); W, H = im.size
    if name in NECK or top == "NONE":
        y0, cx = NECK.get(name, 0), .5
    else:
        ft, fb, cx = float(top), float(rest[0]), float(rest[1]); fh = fb - ft
        y0 = max(0, int((ft - fh * .75) * H))
    h = H - y0
    w = min(W, round(h * 2 / 3)); h = round(w * 3 / 2)
    x0 = max(0, min(W - w, round(cx * W - w / 2)))
    k = im.crop((x0, y0, x0 + w, y0 + h))
    for size in (800, 1200, 1600, 2400):
        if size > w and size != 800: continue
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{name}.jpg", quality=86, optimize=True, progressive=True)
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{name.removesuffix('-kurti')}.webp", quality=82, method=6)
    print(name, top, (x0, y0), k.size)
