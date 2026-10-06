"""saubhya.com share image (og.jpg, 1200x630): photo right, blush panel left with logo, headline and WhatsApp CTA.
2026-10-06: the meta-tag scan flagged "image is missing conversion text". python3 tools/og.py <photo.jpg> <fonts_dir>"""
import sys
from PIL import Image, ImageDraw, ImageFont
src, fd = sys.argv[1], sys.argv[2]
W, H = 1200, 630; PW = 640                                  # photo panel width
BLUSH, INK, MUTED, WA = (0xF7, 0xE4, 0xE8), (0x4A, 0x1E, 0x33), (0x7A, 0x4A, 0x60), (0x1F, 0x7A, 0x4D)
ph = Image.open(src).convert('RGB')                          # the previous og.jpg (her smiling at the gate, purple kurti)
ph = ph.crop((120, 0, 120 + round(PW * ph.height / H), ph.height)).resize((PW, H), Image.LANCZOS)
im = Image.new('RGB', (W, H), BLUSH); im.paste(ph, (W - PW, 0))
d = ImageDraw.Draw(im)
logo = Image.open('public/images/logo-dark.png').convert('RGBA'); logo.thumbnail((110, 116)); im.paste(logo, (64, 52), logo)
disp = ImageFont.truetype(f'{fd}/bodoni-moda-500-latin.ttf', 50)
txt = ImageFont.truetype(f'{fd}/mukta-500-latin.ttf', 25); btn = ImageFont.truetype(f'{fd}/mukta-600-latin.ttf', 26)
y = 214
for line in ['Handpicked kurtis', 'for every day']:
    d.text((64, y), line, font=disp, fill=INK); y += 60
for k, line in enumerate(['Embroidered cotton viscose.', 'Delivery all over Nepal.']):
    d.text((64, y + 12 + k * 32), line, font=txt, fill=MUTED)
label = 'Order on WhatsApp'; tw = d.textlength(label, font=btn); bx, by, bh = 64, y + 100, 58
d.rounded_rectangle((bx, by, bx + tw + 56, by + bh), radius=bh // 2, fill=WA)
d.text((bx + 28, by + bh / 2), label, font=btn, fill='white', anchor='lm')
d.text((64, H - 50), 'saubhya.com', font=txt, fill=MUTED)
assert max(d.textlength(t, font=disp) for t in ['Handpicked kurtis', 'for every day']) + 64 < W - PW - 32
im.save('public/images/og.jpg', quality=88, optimize=True, progressive=True); print('ok')
