#!/usr/bin/env python3
"""Dec 8 update: four short kurtis from the sconce-wall reels -> hq/ + thumbs/, same files make_images.py makes.
Rule (CLAUDE.md): only the best. Face only with a real open smile, otherwise cut just below the chin; whole kurti, head to hem.
Source: the public @saubhya.np reels (the original clips are no longer on disk), 1080p or 1440p. Every frame at 5 fps was
face-scored (facescore) and the top full-body frames eye-checked.
Masters: ~/Documents/Saubhya/site_stills_1208/masters/ (frame n of fps=5; the reels sit one folder up):
  red-bell          DedEwaESmWc #42  (hands together, bell sleeves; closed-lip smile -> below the chin)
  red-garden        DecHPg5ppzJ #14  (arms out, sleeve and hem embroidery; pout -> below the chin)
  red-floral        DdFj4trSJwb @ 10.3 s (standing still, sharpest frame; mid-word -> below the chin). Was #34: soft,
                    arm blurred mid-swing, caught mid-word (Rohan 2026-12-09: 'This is bad')
  royal-blue-tonal  Dd85ySYoOfv #98  (open smile, eyes open, head to hem; no caption on this frame)   FACE
Left off: Cream Placket (DfJG2_2xi_G). Every frame cuts the long kurti mid-thigh, so no head-to-hem shot.
Run: swiftc -O tools/faces.swift -o tools/faces && python3 tools/stills_1208.py"""
import pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / "public/images/hq"; TH = ROOT / "public/images/thumbs"
SRC = pathlib.Path("~/Documents/Saubhya/site_stills_1208/masters").expanduser()
NAMES = ["red-bell", "red-garden", "red-floral", "royal-blue-tonal"]
FACE = {"royal-blue-tonal"}

for line in subprocess.run([str(ROOT / "tools/faces"), *(str(SRC / f"{n}.png") for n in NAMES)],
                           capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, bot, cx, *_ = line.split()
    src = pathlib.Path(path).stem; name = f"{src}-kurti"
    im = Image.open(path).convert("RGB"); W, H = im.size
    ft, fb, cx = float(top), float(bot), float(cx)
    if src in FACE:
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
    k.resize((240, 360), Image.LANCZOS).save(TH / f"{src}.webp", quality=82, method=6)
    print(name, (x0, y0), k.size)
