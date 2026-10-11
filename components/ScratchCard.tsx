"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { WA } from "@/data/site";
import { track } from "./Analytics";

const KEY = "saubhya_luck";
// seen = a 1-year cookie (Rohan asked for a cookie) or the older localStorage flag; either one keeps it hidden
const seen = () => {
  if (document.cookie.split("; ").some(c => c.startsWith(`${KEY}=`))) return true;
  try { return !!localStorage.getItem(KEY); } catch { return false; }
};
const remember = () => {
  document.cookie = `${KEY}=1; max-age=${60 * 60 * 24 * 365}; path=/; SameSite=Lax`;
  try { localStorage.setItem(KEY, "1"); } catch {}
};

// Scratch card popup: once per visitor, prize = free delivery (approved by Rohan 2026-10-06)
export default function ScratchCard({ bg }: { bg: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [code, setCode] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const ctx = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    if (seen() || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return;
    setCode("SAUBHYA-FD-" + Math.random().toString(36).slice(2, 6).toUpperCase());
    // mark it seen the moment it shows, so a refresh (closed or not) never brings it back
    const t = setTimeout(() => { remember(); setOpen(true); track("scratch_card_shown"); }, 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => { if (done) track("scratch_card_revealed"); }, [done]);

  const close = useCallback(() => { remember(); setOpen(false); }, []);

  // foil: rose cloth scattered with little five-petal flowers, like the kurtis' thread work
  const paint = useCallback(() => {
    const el = card.current, c = cv.current?.getContext("2d", { willReadFrequently: true });
    if (!el || !c || !cv.current) return;
    const r = el.getBoundingClientRect(), d = devicePixelRatio || 1;
    cv.current.width = r.width * d; cv.current.height = r.height * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#EBB8C6"; c.fillRect(0, 0, r.width, r.height);
    const flower = (x: number, y: number, s: number, col: string) => {
      c.fillStyle = col;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        c.beginPath(); c.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * .62, s * .42, a, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = "#FDF6F7"; c.beginPath(); c.arc(x, y, s * .38, 0, Math.PI * 2); c.fill();
    };
    for (let y = 14, row = 0; y < r.height + 20; y += 34, row++)
      for (let x = row % 2 ? 30 : 12; x < r.width + 20; x += 38) flower(x, y, 4.2, (x + y) % 3 ? "rgba(194,80,127,.32)" : "rgba(223,207,234,.95)");
    c.fillStyle = "rgba(253,246,247,.82)";
    c.beginPath(); c.roundRect(r.width * .14, r.height * .34, r.width * .72, r.height * .32, 999); c.fill();
    c.fillStyle = "#4A1E33"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `italic 400 ${Math.round(r.width / 9)}px Fondamento, "Apple Chancery", cursive`;
    c.fillText("Scratch here", r.width / 2, r.height / 2 + r.width / 60);
    // erase with an opaque stroke: reusing the 9%-alpha hatch colour made each swipe remove only 9% of the foil
    c.globalCompositeOperation = "destination-out"; c.strokeStyle = "#000"; c.lineCap = c.lineJoin = "round"; c.lineWidth = Math.max(34, r.width / 9);
    ctx.current = c;
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", key);
    // wait for the display font so "Scratch here" isn't drawn in the fallback serif; repaint if the card is resized
    let ro: ResizeObserver | undefined;
    document.fonts.load('italic 400 40px Fondamento').finally(() => {
      paint();
      let w = card.current?.offsetWidth;
      ro = new ResizeObserver(() => { if (card.current && card.current.offsetWidth !== w) { w = card.current.offsetWidth; paint(); } });
      if (card.current) ro.observe(card.current);
    });
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); ro?.disconnect(); };
  }, [open, close, paint]);

  const last = useRef<[number, number] | null>(null);
  const strokes = useRef(0);
  const pos = (e: React.PointerEvent): [number, number] => {
    const r = cv.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const cleared = () => {
    const c = ctx.current, el = cv.current;
    if (!c || !el) return 0;
    const { data } = c.getImageData(0, 0, el.width, el.height);
    let n = 0, m = 0;
    for (let i = 3; i < data.length; i += 64) { m++; if (data[i] === 0) n++; }
    return n / m;
  };

  if (!open) return null;
  const claim = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi Saubhya, I won free delivery on the scratch card!\nCode: ${code}`)}`;

  return (
    <div className="luck open" role="dialog" aria-modal="true" aria-labelledby="luck-h">
      <div className="luck-bg">{bg}</div>
      <button className="x" type="button" aria-label="Close" onClick={close}><svg aria-hidden="true"><use href="#close" /></svg></button>
      <div className="luck-box">
        <img className="logo badge" src="/images/wordmark-gold.png" alt="Saubhya" width={240} height={92} />
        <h2 id="luck-h">Try your luck</h2>
        <p className="lsub">Scratch below to see what you won</p>
        <div className={done ? "scratch done" : "scratch"} ref={card}>
          <div className="prize" aria-live="polite">
            <small>You won</small>
            <b>Free delivery</b>
            <span>All over Nepal, on your order</span>
            <code>{code}</code>
          </div>
          <canvas
            ref={cv} aria-hidden="true"
            onPointerDown={e => { last.current = pos(e); e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={e => {
              const c = ctx.current;
              if (!last.current || !c) return;
              const p = pos(e);
              c.beginPath(); c.moveTo(...last.current); c.lineTo(...p); c.stroke(); last.current = p;
              if (++strokes.current % 12 === 0 && cleared() > 0.45) setDone(true);
            }}
            onPointerUp={() => { last.current = null; if (cleared() > 0.45) setDone(true); }}
            onPointerCancel={() => { last.current = null; }}
          />
        </div>
        <a
          className={done ? "btn claim ready" : "btn claim"} href={done ? claim : undefined} target="_blank" rel="noopener"
          aria-disabled={!done} onClick={() => { remember(); setTimeout(() => setOpen(false), 300); }}
        >
          <svg aria-hidden="true"><use href="#wa" /></svg>Claim on WhatsApp
        </a>
        {!done && <button className="reveal" type="button" onClick={() => setDone(true)}>Can't scratch? Tap here</button>}
      </div>
    </div>
  );
}
