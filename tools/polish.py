"""polish.py IN OUT [MASK] : gentle editorial finish that keeps the kurti's hue.
   MASK (person segmentation, white = her): rebuild the studio wall behind her as a clean soft gradient (no switch,
   no marks, her shadow kept soft), with fine grain so it doesn't look plastic.
   Tone: lift the mid-tones a little (faces brighter, never darker), local clarity, vibrance on muted colours, fine sharpening."""
import sys, numpy as np, cv2
src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_COLOR).astype(np.float32) / 255
H, W = im.shape[:2]
if len(sys.argv) > 3:
    m = cv2.imread(sys.argv[3], cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    s = 8; small = cv2.resize(im, (W // s, H // s), interpolation=cv2.INTER_AREA)
    hole = (cv2.resize(m, (W // s, H // s)) > 0.05).astype(np.uint8)
    hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
    filled = cv2.inpaint((small * 255).astype(np.uint8), hole * 255, 15, cv2.INPAINT_TELEA).astype(np.float32) / 255
    filled = cv2.GaussianBlur(filled, (0, 0), 14)
    wall = cv2.resize(filled, (W, H), interpolation=cv2.INTER_CUBIC)
    wl = cv2.cvtColor(np.clip(wall, 0, 1), cv2.COLOR_BGR2LAB)              # yellow wall -> soft warm off-white
    wl[..., 1] = wl[..., 1] * 0.4 + 1.0; wl[..., 2] = wl[..., 2] * 0.35 + 4.0
    wl[..., 0] = np.clip(wl[..., 0] * 1.03 + 1.5, 0, 98)
    wall = cv2.cvtColor(wl, cv2.COLOR_LAB2BGR)
    wall += np.random.default_rng(1).normal(0, 0.006, wall.shape).astype(np.float32)
    a = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None]
    im = a * im + (1 - a) * wall
lab = cv2.cvtColor(np.clip(im, 0, 1), cv2.COLOR_BGR2LAB); L = lab[..., 0] / 100
blur = cv2.GaussianBlur(L, (0, 0), 18); L = L + 0.10 * (L - blur)
L = np.clip(L, 0, 1) ** 0.94                                   # mid-tone lift
L = L + 0.035 * np.sin(2 * np.pi * L) * (L > 0.5)              # a little highlight snap, shadows untouched
lab[..., 0] = np.clip(L, 0, 1) * 100
a_, b_ = lab[..., 1], lab[..., 2]; c = np.sqrt(a_ * a_ + b_ * b_); k = 1 + 0.10 * np.exp(-c / 25)
lab[..., 1] *= k; lab[..., 2] *= k
out = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
sh = cv2.GaussianBlur(out, (0, 0), 1.0); out = out + 0.30 * (out - sh)
cv2.imwrite(dst, (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8))
