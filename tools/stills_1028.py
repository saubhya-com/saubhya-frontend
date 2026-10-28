#!/usr/bin/env python3
"""Oct 27 shoot kurtis, re-picked 2026-10-28 -> the same hq/ + thumbs/ files make_images.py makes.
Rohan's rule (2026-10-28): every photo shows the whole kurti; her face only when she is really smiling, otherwise cut just
below the chin ("if no simle, just kurti no face"). No mic or mic hand anywhere on the kurti.
Masters: ~/Documents/Saubhya/site_stills_1028c/masters/, pulled with tools/still.py (Apple HDR->SDR colour) from ~/Downloads:
  red-yoke IMG_5225 @ 38.25 (smiling, head to hem)   plum-star IMG_5220 @ 6.0   navy-bloom IMG_5226 @ 20.0
  ivory-notch IMG_5216 @ 176.0                       ivory-rose IMG_5229 @ 50.0
Picked by face-scoring every frame (facescore) and checking every frame of each kurti by eye. The other 7 Oct 27 kurtis
(Red Paisley, Magenta Floral, Royal Blue Gold, Black Gold, Ivory Tonal, Lavender Floral, Mint Green) have the mic hand on
the kurti in every take, so they are off the site until there are mic-free pose clips (Rohan picked this, 2026-10-28).
CHIN = px from the top where the neck-down crop starts (set by eye where Vision finds no face). Run: tools/stills_1028.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1028c/masters").expanduser()
FACE = {"red-yoke-kurti"}                              # smiling: keep the face, crop from just above the head
CHIN = {"plum-star-kurti": 110, "navy-bloom-kurti": 190}
NAMES = ["red-yoke-kurti", "plum-star-kurti", "navy-bloom-kurti", "ivory-notch-kurti", "ivory-rose-kurti"]
for line in subprocess.run([str(ROOT / "tools/faces"), *(str(SRC / f"{n}.png") for n in NAMES)], capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, *rest = line.split()
    name = pathlib.Path(path).stem
    im = Image.open(path).convert("RGB"); W, H = im.size
    ft, fb, cx = (float(top), float(rest[0]), float(rest[1])) if top != "NONE" else (0, 0, .5)
    if name in FACE:
        y0 = max(0, int((ft - (fb - ft) * .6) * H))
    else:
        y0 = CHIN.get(name) or int(fb * H) + 10
        im = im.crop((0, y0, W, H)); y0 = 0; H = im.height   # no face in any file, not even the full-frame jpg
    h = H - y0
    w = min(W, round(h * 2 / 3)); h = round(w * 3 / 2)
    x0 = max(0, min(W - w, round(cx * W - w / 2)))
    k = im.crop((x0, y0, x0 + w, y0 + h))
    for f in OUT.glob(f"{name}-front-*.webp"): f.unlink()
    for size in (800, 1200, 1600, 2400):
        if size > w and size != 800: continue
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{name}.jpg", quality=86, optimize=True, progressive=True)
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{name.removesuffix('-kurti')}.webp", quality=82, method=6)
    print(name, top, (x0, y0), k.size)
