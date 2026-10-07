"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Slide = { pic: ReactNode; name: string };

// Hero carousel: crossfade every 5 s, dots to jump, swipe on phones, pauses when the tab is hidden or reduced motion;
// the plum column names the kurti on screen.
export default function Hero({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0); // bumped on manual moves so the 5 s timer restarts
  // slides 2+ sit in the viewport (just at opacity 0), so their lazy imgs would load at once and slow the first
  // photo, the page's LCP; they're only rendered after the window load event
  const [loaded, setLoaded] = useState(false);
  const x0 = useRef<number | null>(null);
  const go = (n: number) => { setI((n + slides.length) % slides.length); setTick(t => t + 1); };

  useEffect(() => {
    if (document.readyState === "complete") return setLoaded(true);
    const on = () => setLoaded(true);
    addEventListener("load", on);
    return () => removeEventListener("load", on);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const play = () => { clearInterval(timer); timer = window.setInterval(() => setI(n => (n + 1) % slides.length), 5000); };
    const vis = () => (document.hidden ? clearInterval(timer) : play());
    play();
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", vis); };
  }, [tick, slides.length]);

  return (
    <section className="hero">
      <div className="wrap">
      <div className="hero-frame">
      <div
        className="hero-media" aria-roledescription="carousel" aria-label="Saubhya kurtis"
        onTouchStart={e => { x0.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (x0.current === null) return;
          const dx = e.changedTouches[0].clientX - x0.current;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
          x0.current = null;
        }}
      >
        {slides.map((s, n) => (
          <figure key={n} className={n === i ? "slide on" : "slide"} aria-hidden={n !== i}>
            {(n === 0 || loaded) && s.pic}
          </figure>
        ))}
      </div>
      </div>
      <div className="hero-copy">
        <div>{children}</div>
        <div className="now">
          <p aria-live="polite">Wearing<b>{slides[i].name}</b></p>
          <div className="dots">
            {slides.map((_, n) => (
              <button key={n} type="button" aria-label={`Photo ${n + 1}`} aria-current={n === i ? "true" : undefined} onClick={() => go(n)} />
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
