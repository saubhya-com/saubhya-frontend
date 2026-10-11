"use client";
import { useEffect } from "react";
import { CLARITY_ID, GA_ID } from "@/data/site";

type Params = Record<string, string | number | undefined>;
type Queue = ((...a: unknown[]) => void) & { q?: unknown[] };
declare global { interface Window { dataLayer?: unknown[]; clarity?: Queue } }

// gtag.js reads the `arguments` objects themselves off dataLayer, so this can't be an arrow or push an array
function gtag(..._a: unknown[]) { (window.dataLayer ||= []).push(arguments); }

// One event goes to both: Google Analytics counts it, Clarity tags the session recording with it.
export const track = (name: string, params: Params = {}) => {
  gtag("event", name, params);
  window.clarity?.("event", name);
};

const load = (src: string) => {
  const s = document.createElement("script");
  s.async = true; s.src = src;
  document.head.append(s);
};
const text = (el: Element) => (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 100);
// where on the page it happened: the section id (or "hero"), or header / footer / scratch_card / sticky_bar
const where = (el: Element) => {
  if (el.closest(".luck")) return "scratch_card";
  if (el.closest(".sticky-wa")) return "sticky_bar";
  const s = el.closest("section, header, footer");
  return s ? s.tagName === "SECTION" ? s.id || s.classList[0] || "section" : s.tagName.toLowerCase() : "page";
};

// Tracks every click, form choice and section reached. The only event that means "WhatsApp opened" is whatsapp_click.
export default function Analytics() {
  useEffect(() => {
    // scripts load on the live site only, so local dev and deploy previews don't count as visitors
    if (/(^|\.)saubhya\.com$/.test(location.hostname)) {
      if (GA_ID) {
        gtag("js", new Date());
        gtag("config", GA_ID);
        load(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
      }
      if (CLARITY_ID) {
        // same queue as Clarity's own snippet: calls made before its script loads are replayed
        const c: Queue = function () { (c.q ||= []).push(arguments); };
        window.clarity ||= c;
        load(`https://www.clarity.ms/tag/${CLARITY_ID}`);
      }
    }

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.("a, button, summary");
      if (!el) return;
      const href = el.getAttribute("href") || "";
      const name =
        href.startsWith("https://wa.me/") ? "whatsapp_click"
        : href.includes("instagram.com") ? "instagram_click"
        : href.includes("tiktok.com") ? "tiktok_click"
        : href.endsWith("#contact") ? "order_cta_click"
        : el.tagName === "SUMMARY" ? "faq_click"
        : "ui_click";
      track(name, {
        section: where(el), link_text: text(el), link_url: href.split("?")[0] || undefined,
        kurti: el.closest("article.card")?.querySelector("h3")?.textContent || undefined,
      });
    };
    // contact form choices (kurti, set type); typed fields are never read
    const onChange = (e: Event) => {
      const el = e.target as HTMLInputElement | HTMLSelectElement;
      if (!el.matches?.('input[type="radio"], select')) return;
      track("form_select", { field: el.name, choice: el.dataset.name || el.value });
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("change", onChange, true);

    // how far down the page each visitor gets
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        io.unobserve(en.target);
        track("section_view", { section: en.target.id });
      }
    }, { threshold: 0.25 });
    document.querySelectorAll("main section[id]").forEach(s => io.observe(s));

    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("change", onChange, true);
      io.disconnect();
    };
  }, []);
  return null;
}
