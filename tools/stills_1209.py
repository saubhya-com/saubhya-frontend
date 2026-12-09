#!/usr/bin/env python3
"""Dec 6 winter shoot (woolen pherans + woolen short kurtis) -> hq/ + thumbs/, same files make_images.py makes.
Rule (CLAUDE.md): face only with a real open smile, otherwise cut just below the chin; whole kurti, head to hem.
Every frame at 2 fps was face-scored (facescore) and the full-length frames eye-checked. Her smile is closed-lipped in every
full-length pheran shot, so all seven are cut below the chin.
Masters: ~/Documents/Saubhya/site_stills_1209/masters/, pulled with tools/still.py (Apple HDR->SDR colour) from ~/Downloads:
  green-pheran          IMG_8444 @ 97.5     purple-pheran   IMG_8448 @ 102.5    wine-pheran   IMG_8448 @ 219.5
  mustard-woolen        IMG_8450 @ 40       ivory-woolen    IMG_8450 @ 80       (wide neck embroidery)
  white-placket-woolen  IMG_8450 @ 165      teal-woolen     IMG_8450 @ 230      (narrow placket embroidery)
Left off: IMG_8449 (the mic-brush prop is in every frame). IMG_8450 is shot neck-down: CHIN = px where the crop starts, set
by eye (Vision finds only her lips at the top edge). Run: swiftc -O tools/faces.swift -o tools/faces && python3 tools/stills_1209.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1209/masters").expanduser()
NAMES = ["green-pheran", "purple-pheran", "wine-pheran", "mustard-woolen", "ivory-woolen", "white-placket-woolen", "teal-woolen"]
CHIN = {"mustard-woolen": 100, "ivory-woolen": 110, "white-placket-woolen": 100, "teal-woolen": 170}

for line in subprocess.run([str(ROOT / "tools/faces"), *(str(SRC / f"{n}.png") for n in NAMES)],
                           capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, *rest = line.split()
    src = pathlib.Path(path).stem; name = f"{src}-kurti"
    im = Image.open(path).convert("RGB"); W, H = im.size
    cx = float(rest[1]) if top != "NONE" else .5
    y0 = CHIN.get(src) or int(float(rest[0]) * H) + int(H * .03)
    im = im.crop((0, y0, W, H)); H = im.height      # no face in any file, not even the full-frame jpg
    w = min(W, round(H * 2 / 3)); h = round(w * 3 / 2)
    x0 = max(0, min(W - w, round(cx * W - w / 2)))
    k = im.crop((x0, 0, x0 + w, h))
    for f in OUT.glob(f"{name}-front-*.webp"): f.unlink()
    for size in (800, 1200, 1600, 2400):
        if size > w and size != 800: continue
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{name}.jpg", quality=86, optimize=True, progressive=True)
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{src}.webp", quality=82, method=6)
    print(name, (x0, y0), k.size)
