#!/usr/bin/env python3
"""Oct 27 shoot kurtis, re-picked 2026-10-28 (Rohan: "the images selected for the website are complete shit") -> the same
hq/ + thumbs/ files make_images.py makes. Replaces tools/stills_1027.py, whose picks had the hand mic in frame or the head cut.
Masters: ~/Documents/Saubhya/site_stills_1028/masters/, pulled with tools/still.py (Apple HDR->SDR colour) from ~/Downloads.
Picked by face-scoring every frame at 2 fps (facescore), then every frame of each kurti checked by eye for the mic, then
4 fps around the best moment: eyes open, soft smile, no mic, no hands over the kurti.
  magenta-floral IMG_5216 @ 168.0   ivory-notch IMG_5216 @ 226.0   red-paisley IMG_5227 @ 0.0    royal-blue-gold IMG_5218 @ 174.0
  black-gold IMG_5218 @ 228.0       ivory-tonal IMG_5218 @ 263.25  plum-star IMG_5218 @ 264.0    navy-bloom IMG_5224 @ 37.75
  lavender-floral IMG_5224 @ 38.05  red-yoke IMG_5225 @ 27.75      mint-green IMG_5228 @ 27.75   ivory-rose IMG_5229 @ 49.45
The shoot is talking takes with a hand mic; the only mic-free moments with a good face are the close-ups at the end of a take,
so 11 of the 12 are waist-up (no hem). Red Yoke (IMG_5225, tripod poses, no mic) is the one head-to-hem photo.
TRIM = px cut off the left edge to drop the mic head poking into frame. Run: tools/stills_1028.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1028/masters").expanduser()
TRIM = {"lavender-floral-kurti": 120, "navy-bloom-kurti": 70, "magenta-floral-kurti": 80, "royal-blue-gold-kurti": 90,
        "ivory-tonal-kurti": 70}
FULL = {"red-yoke-kurti"}   # full-body shot: crop from just above the head, centred on the face, like stills_1014.py
NAMES = ["magenta-floral-kurti", "ivory-notch-kurti", "red-paisley-kurti", "royal-blue-gold-kurti", "black-gold-kurti",
         "ivory-tonal-kurti", "plum-star-kurti", "navy-bloom-kurti", "lavender-floral-kurti", "red-yoke-kurti",
         "mint-green-kurti", "ivory-rose-kurti"]
for line in subprocess.run([str(ROOT / "tools/faces"), *(str(SRC / f"{n}.png") for n in NAMES)], capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, *rest = line.split()
    name = pathlib.Path(path).stem
    im = Image.open(path).convert("RGB")
    im = im.crop((TRIM.get(name, 0), 0, im.width, im.height)); W, H = im.size
    if name in FULL:
        if top == "NONE": raise SystemExit(f"no face found in {name}")
        ft, fb, cx = float(top), float(rest[0]), (float(rest[1]) * int(rest[2]) - TRIM.get(name, 0)) / W; fh = fb - ft
        y0 = max(0, int((ft - fh * .75) * H)); h = H - y0
        w = min(W, round(h * 2 / 3)); h = round(w * 3 / 2)
        x0 = max(0, min(W - w, round(cx * W - w / 2)))
    else:   # waist-up close-up: full width, 2:3 from the top of the frame
        x0, y0, w = 0, 0, W; h = round(w * 3 / 2)
    k = im.crop((x0, y0, x0 + w, y0 + h))
    for f in OUT.glob(f"{name}-front-*.webp"): f.unlink()
    for size in (800, 1200, 1600, 2400):
        if size > w and size != 800: continue
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{name}.jpg", quality=86, optimize=True, progressive=True)
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{name.removesuffix('-kurti')}.webp", quality=82, method=6)
    print(name, top, (x0, y0), k.size)
