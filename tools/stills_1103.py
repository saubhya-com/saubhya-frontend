#!/usr/bin/env python3
"""Nov 1 shoot 3-piece sets (~/Documents/untitled folder, IMG_9841-9937) -> hq/ + thumbs/, same files make_images.py makes.
Rule (Rohan, 2026-11-03, also in CLAUDE.md): only the best. Her face only with a real open smile, otherwise cut just below the
chin; the whole kurti from the front, head to hem; if her face or the kurti does not look good, it does not go on the site.
Every photo (47 HEIC) and every video (5 fps facescore, threepiece_build/score/full.tsv) was scored and eye-checked.
Masters: ~/Documents/Saubhya/site_stills_1103/masters/ (video stills via tools/still.py = Apple HDR->SDR colour):
  mauve-keyhole IMG_9880 @ 5.0   (café stairs, open smile, head to hem)       FACE
  red-fan       IMG_9936 @ 39.8  (marigold field, open smile, flower in hand)  FACE
  green-leaf    IMG_9847.HEIC    (street shade = the true dark green; closed-lip smile -> below the chin)
  sand-vine     IMG_9895 @ 0.4   (looking away, hair over face -> below the chin)
  peach-chikan  IMG_9904 @ 48.6  (soft smile only -> below the chin)
Left off: the chocolate-brown set. Its only standing shot (IMG_9881 @ 26.6) cuts the kurti mid-shin, every other shot is
seated. Rejected: all seated café/garden/wall photos (kurti folded on the lap), the sunglasses + drink photos (9909-9919),
9848/9862 (eyes closed), 9884 (looking down), 9934 (eyes down), 9854 green video (dupatta over the kurti, reads olive in sun).
Run: python3 tools/stills_1103.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1103/masters").expanduser()
FACES = pathlib.Path("~/code/personal/saubhya-site/tools/faces").expanduser()
MAP = {"mauve-keyhole-kurti": "mauve", "red-fan-kurti": "red", "green-leaf-kurti": "green", "sand-vine-kurti": "beige",
       "peach-chikan-kurti": "peach"}
FACE = {"mauve-keyhole-kurti", "red-fan-kurti"}
for name, src in MAP.items():
    path = SRC / f"{src}.png"
    top, *rest = subprocess.run([str(FACES), str(path)], capture_output=True, text=True, check=True).stdout.split()[1:]
    im = Image.open(path).convert("RGB"); W, H = im.size
    ft, fb, cx = float(top), float(rest[0]), float(rest[1])
    if name in FACE:
        y0 = max(0, int((ft - (fb - ft) * .6) * H))
    else:
        y0 = int(fb * H) + int(H * .03)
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
    print(name, (x0, y0), k.size)
