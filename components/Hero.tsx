"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLoaded } from "./AfterLoad";

type Slide = { pic: ReactNode; name: string; href: string };

// Hero carousel: crossfade every 5 s, dots to jump, swipe on phones, pauses when the tab is hidden or reduced motion;
// the plum column names the kurti on screen. A tap on the photo opens WhatsApp asking the price of that kurti
// (visitors tapped the photo and nothing happened: Clarity, Oct 2026).
export default function Hero({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0); // bumped on manual moves so the 5 s timer restarts
  // slides 2+ sit in the viewport (just at opacity 0), so their lazy imgs would load at once and slow the first
  // photo, the page's LCP; they're only rendered after the window load event
  const loaded = useLoaded();
  const x0 = useRef<number | null>(null);
  const swiped = useRef(false); // a swipe must not also count as a tap on the photo link
  const go = (n: number) => { setI((n + slides.length) % slides.length); setTick(t => t + 1); };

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
        onTouchStart={e => { x0.current = e.touches[0].clientX; swiped.current = false; }}
        onTouchEnd={e => {
          if (x0.current === null) return;
          const dx = e.changedTouches[0].clientX - x0.current;
          if (Math.abs(dx) > 40) { swiped.current = true; go(i + (dx < 0 ? 1 : -1)); }
          x0.current = null;
        }}
      >
        {slides.map((s, n) => (
          <figure key={n} className={n === i ? "slide on" : "slide"} aria-hidden={n !== i}>
            {(n === 0 || loaded) && s.pic}
          </figure>
        ))}
        <a
          className="hero-link" href={slides[i].href} target="_blank" rel="noopener"
          aria-label={`Ask the price of ${slides[i].name} on WhatsApp`}
          onClick={e => { if (swiped.current) { e.preventDefault(); swiped.current = false; } }}
        >
          <span className="wa-dot" aria-hidden="true"><svg aria-hidden="true"><use href="#wa" /></svg></span>
        </a>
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
