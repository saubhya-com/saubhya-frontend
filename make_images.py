#!/usr/bin/env python3
"""Web sizes (800w + 1600w WebP, 1200w JPG) for the site photos, into public/images/hq/, the 2:3 site crops, plus the
240x360 kurti picker thumbs in public/images/thumbs/ (one per data/kurtis.json entry). Run after adding a photo or a kurti.
Masters live in ~/Documents/Saubhya/site_photos/ (picked 2026-10-06 by face-scoring every take of the List.xlsx kurtis,
then checked by eye: eyes open, natural smile, no mic in frame). Video stills there were pulled with
edit_tools/apple_color.py (Apple HDR->SDR colour); the HEIC photos were converted with sips.
  purple-tonal-kurti-outdoor  IMG_9097.heic      purple-tonal-kurti-gate   IMG_9085.heic
  lilac-vine-kurti            IMG_9020 @ 27.0 s  blush-lilac-kurti-smile   IMG_8996 @ 31.5 s
  mauve-yoke-kurti            IMG_9031 @ 59.0 s  blush-lilac-kurti-embroidery IMG_8999 @ 20.0 s
    (2026-10-06: 56.5 s had her eyes closed; moved to site_photos/replaced/)
  royal-blue-vine-kurti       IMG_3773 @ 18.0 s  (the only no-mic frame of the blue part of that clip)
  From the 2026-09-29 IG export (media/reels/, 720x1280 SDR, so no Apple colour step), replacing mouth-open covers:
  black-silver-kurti  202608/18173169646428919 @ 0.5 s   wine-floral-kurti  202605/18024102164827736 @ 6.5 s
  black-rose-kurti    202607/18064919519720858 @ 1.0 s
  white-grey-floral-kurti  202605/18103593742966008 @ 11.0 s, cropped to (90,150)-(622,860): the gold Saubhya logo
    is burned into that reel on her chest in every frame, so the crop stops above it
  navy-garden-kurti           IMG_3645 @ 423 s   purple-tonal-kurti-studio IMG_3645 @ 237 s
  blue-notch-kurti            IMG_3636 @ 33.5 s  royal-blue-tonal-kurti    IMG_3638 @ 195 s
  maroon-kurti-lookbook       footage/IMG_9268 @ 110.5 s
  royal-blue-tonal-kurti-hero = royal-blue-tonal-kurti with the left 22% (light switch) cropped off
  Added 2026-10-06 (front-on, full length; studio clips Apple-SDR via avconvert, reels straight from the IG export):
  royal-blue-tonal-kurti-pose IMG_3638 @ 204.5 s (mic-free posing end of the clip)
  maroon-v-neck-kurti  202606/18124249099644989 @ 1.0 s    rani-pink-kurti  202609/17895875886398741 @ 14.1 s
  teal-floral-kurti    202606/18155353555468817 @ 15.2 s   red-floral-kurti 202609/18104638574614534 @ 10.0 s
  (teal's studio clip IMG_3643 has the hand mic beside her face in every front frame)
Never use the List.xlsx / kurti-catalog sheet images on the site (Rohan, 2026-10-06).
Re-picked + finished 2026-10-06 (originals kept in site_photos/raw_2026-10-06/): every frame of the HD clips was scored
(Vision face quality, eyes open, mouth, yaw, sharpness) and the best checked by eye. New frames:
  blue-notch-kurti IMG_3636 @ 27.5 s (big smile)   navy-garden-kurti IMG_3771 @ 39 s (front-on, both sleeves;
    IMG_3645 @ 467 s was rejected by Rohan: smirk, stiff clasped hands)
  mauve-yoke-kurti untitled folder/IMG_9031 @ 1 s (front-on, full flare)
Then a finish pass on every HD master: studio shots get the wall rebuilt behind her (Vision person segmentation; no
light switch, no marks, yellow wall -> warm off-white); all get a mid-tone lift, light clarity, vibrance on muted
colours only and fine sharpening, so the kurti colour itself doesn't shift. Scripts: tools/still.py, tools/polish.py,
tools/seg.swift."""
import json
import pathlib
import subprocess
from PIL import Image, ImageOps
SRC = pathlib.Path("~/Documents/Saubhya/site_photos").expanduser()
ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "public" / "images" / "hq"
OUT.mkdir(parents=True, exist_ok=True)
for p in sorted(SRC.glob("*.*")):
    if p.suffix.lower() not in (".png", ".jpg"): continue
    im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    for w in (800, 1600):
        r = im.copy(); r.thumbnail((w, w * 3)); r.save(OUT / f"{p.stem}-{w}.webp", quality=84, method=6)
    r = im.copy(); r.thumbnail((1200, 3600)); r.save(OUT / f"{p.stem}.jpg", quality=86, optimize=True, progressive=True)
    print(p.stem, im.size)

# Site crops (2026-10-06): one 2:3 portrait per photo in FRAMES, cut from the full-res master, never upscaled.
#   "full"   = head to hem: her face looks good, so it stays (Rohan: "if the face looks good show the face")
#   "nohead" = a clean cut at the neck, no chin or lips peeking in, for a strong kurti shot with an odd face
# Head top, chin and body centre come from macOS Vision (tools/faces.swift). Output: hq/<name>-front-{800,1200,1600,2400}.webp
# (only sizes the crop can fill) + hq/<name>-front.jpg (1200w fallback).
FRAMES = {
    "purple-tonal-kurti-outdoor": "full", "purple-tonal-kurti-gate": "full", "purple-tonal-kurti-studio": "full",
    "lilac-vine-kurti": "full", "blush-lilac-kurti-smile": "full", "mauve-yoke-kurti": "full",
    "navy-garden-kurti": "full", "blue-notch-kurti": "full", "royal-blue-tonal-kurti-pose": "full",
    "black-rose-kurti": "full", "black-silver-kurti": "full", "wine-floral-kurti": "full",
    "maroon-v-neck-kurti": "full", "rani-pink-kurti": "full", "teal-floral-kurti": "full",
    "red-floral-kurti": "nohead",
}
FACES = ROOT / "tools" / "faces"
if not FACES.exists():
    subprocess.run(["swiftc", "-O", "-o", str(FACES), str(ROOT / "tools" / "faces.swift")], check=True)
masters = {p.stem: p for p in SRC.glob("*.*") if p.suffix.lower() in (".png", ".jpg")}
for line in subprocess.run([str(FACES), *(str(masters[n]) for n in FRAMES)], capture_output=True, text=True, check=True).stdout.splitlines():
    path, top, *rest = line.split()
    name = pathlib.Path(path).stem
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB"); W, H = im.size
    if top == "NONE": raise SystemExit(f"no face found in {name}: frame it by hand")
    ft, fb, cx = float(top), float(rest[0]), float(rest[1]); fh = fb - ft
    y0 = (ft - fh * .75) if FRAMES[name] == "full" else (fb + fh * .55)   # hair above the face / below the chin line
    y0 = max(0, int(y0 * H)); h = H - y0                                     # always run to the bottom: the hem stays in
    w = min(W, round(h * 2 / 3)); h = round(w * 3 / 2)
    x0 = max(0, min(W - w, round(cx * W - w / 2)))
    k = im.crop((x0, y0, x0 + w, y0 + h))
    for size in (800, 1200, 1600, 2400):
        if size > w and size != 800: continue
        r = k.copy(); r.thumbnail((size, size * 2)); r.save(OUT / f"{name}-front-{size}.webp", quality=86, method=6)
    r = k.copy(); r.thumbnail((1200, 2400)); r.save(OUT / f"{name}-front.jpg", quality=88, optimize=True, progressive=True)
    print("site crop", name, FRAMES[name], k.size)

# Small 2:3 WebP for the form's kurti picker and the review cards: the kurti's own site crop, shrunk.
THUMBS = ROOT / "public" / "images" / "thumbs"
THUMBS.mkdir(exist_ok=True)
for k in json.loads((ROOT / "data" / "kurtis.json").read_text()):
    src = OUT / f"{k['hq']}-front.jpg"
    with Image.open(src) as im:
        im.convert("RGB").resize((240, 360), Image.LANCZOS).save(THUMBS / f"{k['slug']}.webp", quality=82, method=6)
    print("thumb", k["slug"])
