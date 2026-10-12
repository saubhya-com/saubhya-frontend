#!/usr/bin/env python3
"""Flat-lay kurti photos (iPhone HEIC, shot on its side, 2026-10-12) -> the same hq/ + thumbs/ files make_images.py makes.
Rotated upright (neck at top), cut to 2:3 from the full-res master (never upscaled), no face step. Run: tools/flatlay.py
Sources: ~/Documents/Saubhya/new/IMG_4442, 4444, 4446 .HEIC (converted first with: sips -s format jpeg -s formatOptions 95)."""
import pathlib, subprocess, tempfile
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/new").expanduser()
# name: (HEIC, crop x offset as a fraction of the spare width: 0 = left edge, .5 = centred)
PICS = {"maroon-border-kurti": ("IMG_4442", 0), "navy-tulip-kurti": ("IMG_4444", .5), "navy-silver-kurti": ("IMG_4446", .5)}
for name, (stem, fx) in PICS.items():
    with tempfile.TemporaryDirectory() as d:
        j = pathlib.Path(d) / "m.jpg"
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "95", str(SRC / f"{stem}.HEIC"), "--out", str(j)], check=True, capture_output=True)
        im = Image.open(j).convert("RGB").rotate(-90, expand=True)
    W, H = im.size; w = round(H * 2 / 3); x0 = round((W - w) * fx)
    k = im.crop((x0, 0, x0 + w, H))
    for size in (800, 1200, 1600, 2400):
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{name}.jpg", quality=86, optimize=True, progressive=True)
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{name.removesuffix('-kurti')}.webp", quality=82, method=6)
    print(name, k.size)
