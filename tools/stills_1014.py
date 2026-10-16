#!/usr/bin/env python3
"""Oct 13 shoot kurtis (added 2026-10-16) -> the same hq/ + thumbs/ files make_images.py makes. The 2026-10-06 masters
folder (site_photos/) is gone, so these new photos get their own script; same 2:3 head-to-hem crop from Vision faces.
Masters: ~/Documents/Saubhya/site_stills_1014/masters/, pulled with tools/still.py (Apple HDR->SDR colour) from
~/Downloads: red-bell-kurti IMG_4571 @ 22.5 s, blue-placket-kurti IMG_4572 @ 72.5 s. Picked by face-scoring every frame at 4 fps
(facescore: eyes >= .33, mouth <= .62, hair in frame, sharp face) and checking the best by eye. Coral Hem (IMG_4569/4570)
has no usable frame (blurred, head cut, blank face), so it stays off the site (Rohan, 2026-10-16: "this image is shit").
Run: tools/stills_1014.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1014/masters").expanduser()
NAMES = ["red-bell-kurti", "blue-placket-kurti"]
for line in subprocess.run([str(ROOT / "tools/faces"), *(str(SRC / f"{n}.png") for n in NAMES)], capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, *rest = line.split()
    name = pathlib.Path(path).stem
    im = Image.open(path).convert("RGB"); W, H = im.size
    if top == "NONE": raise SystemExit(f"no face found in {name}")
    ft, fb, cx = float(top), float(rest[0]), float(rest[1]); fh = fb - ft
    y0 = max(0, int((ft - fh * .75) * H)); h = H - y0
    w = min(W, round(h * 2 / 3)); h = round(w * 3 / 2)
    x0 = max(0, min(W - w, round(cx * W - w / 2)))
    k = im.crop((x0, y0, x0 + w, y0 + h))
    for size in (800, 1200, 1600, 2400):
        if size > w and size != 800: continue
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{name}.jpg", quality=86, optimize=True, progressive=True)
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{name.removesuffix('-kurti')}.webp", quality=82, method=6)
    print(name, (x0, y0), k.size)
