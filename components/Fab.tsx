"use client";
import { useEffect, useState } from "react";

// WhatsApp button shows once the hero is passed and jumps to the order form; hidden while the form is on screen
export default function Fab() {
  const [past, setPast] = useState(false);
  const [atForm, setAtForm] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(scrollY > innerHeight * 0.75);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const form = document.getElementById("contact");
    const io = form && new IntersectionObserver(([e]) => setAtForm(e.isIntersecting), { threshold: 0.25 });
    if (form && io) io.observe(form);
    return () => { removeEventListener("scroll", onScroll); io?.disconnect(); };
  }, []);
  return (
    <a className={past && !atForm ? "fab on" : "fab"} href="#contact" aria-label="Message Saubhya on WhatsApp">
      <svg aria-hidden="true"><use href="#wa" /></svg>
    </a>
  );
}
