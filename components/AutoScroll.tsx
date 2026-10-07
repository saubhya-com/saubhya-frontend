"use client";
import { useEffect } from "react";

// Moves a phone swipe row (e.g. .look) one card every few seconds, back to the start after the last one.
// Does nothing where the row isn't scrollable (desktop grid), off screen, in a hidden tab, with reduced motion,
// and waits a while after the visitor touches the row so it never fights her swipe.
export default function AutoScroll({ target, every = 3500 }: { target: string; every?: number }) {
  useEffect(() => {
    const row = document.querySelector<HTMLElement>(target);
    if (!row || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false, heldUntil = 0;
    const hold = () => { heldUntil = Date.now() + 8000; };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.6 });
    io.observe(row);
    row.addEventListener("pointerdown", hold);
    row.addEventListener("touchstart", hold, { passive: true });
    row.addEventListener("wheel", hold, { passive: true });

    const timer = setInterval(() => {
      if (!seen || document.hidden || Date.now() < heldUntil || row.scrollWidth <= row.clientWidth + 1) return;
      const cards = [...row.children] as HTMLElement[];
      const x = (n: number) => cards[n].offsetLeft - cards[0].offsetLeft;
      const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
      const now = cards.findIndex((_, n) => x(n) >= row.scrollLeft - 2);
      row.scrollTo({ left: atEnd ? 0 : x(Math.min(now + 1, cards.length - 1)), behavior: "smooth" });
    }, every);

    return () => {
      clearInterval(timer); io.disconnect();
      row.removeEventListener("pointerdown", hold); row.removeEventListener("touchstart", hold); row.removeEventListener("wheel", hold);
    };
  }, [target, every]);
  return null;
}
