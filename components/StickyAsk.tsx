"use client";
import { useEffect, useState } from "react";

// Phones only (hidden by CSS above 900px): a WhatsApp button pinned to the bottom of the screen, because most visitors
// stop scrolling in the top half of the page and never reach the contact form (Clarity, Oct 2026). It steps aside
// while a better WhatsApp button is already on screen: the hero link, the collection (each kurti has its own, which
// names the kurti in the message), the contact form, the footer.
// `hide`: the elements that already offer WhatsApp; the default is the home page's set.
export default function StickyAsk({ href, hide = ".hero .ctas, #collection, #contact, footer" }: { href: string; hide?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const els = [...document.querySelectorAll(hide)];
    const on = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      for (const en of entries) en.isIntersecting ? on.add(en.target) : on.delete(en.target);
      setShow(on.size === 0);
    });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [hide]);
  return (
    <a
      className={show ? "btn btn-wa sticky-wa on" : "btn btn-wa sticky-wa"} href={href} target="_blank" rel="noopener"
      aria-hidden={!show} tabIndex={show ? undefined : -1}
    >
      <svg aria-hidden="true"><use href="#wa" /></svg>Ask the price on WhatsApp
    </a>
  );
}
