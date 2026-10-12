"use client";
import { useEffect, useRef, type FormEvent } from "react";
import { WA } from "@/data/site";
import { track } from "./Analytics";

type Option = { slug: string; name: string; ig?: string; thumb: string };

// Contact form -> opens WhatsApp with the message filled in; the visitor still taps send.
export default function ContactForm({ options }: { options: Option[] }) {
  const name = useRef<HTMLInputElement>(null);
  // every WhatsApp button on the page links to #contact. On phones the form sits below the intro, so scroll to the
  // form itself; on desktop the whole section fits, and once the smooth scroll lands the cursor goes in Name.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href="#contact"]')) return;
      if (matchMedia("(max-width: 900px)").matches) {
        e.preventDefault();
        history.pushState(null, "", "#contact");
        name.current?.closest(".inner")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (matchMedia("(pointer: fine)").matches) {
        setTimeout(() => name.current?.focus({ preventScroll: true }), 700);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    const opt = form.querySelector<HTMLInputElement>('input[name="kurti"]:checked');
    const lines = ["Hi Saubhya", `Name: ${val("name")}`];
    if (opt?.value) lines.push(`Kurti: ${opt.dataset.name}${opt.value.startsWith("http") ? ` ${opt.value}` : ""}`);
    if (val("type")) lines.push(`Looking for: ${val("type")}`);
    if (val("bust")) lines.push(`Bust: ${val("bust")} inch`);
    if (val("message")) lines.push("", val("message"));
    track("whatsapp_click", { section: "contact_form", link_text: "Send on WhatsApp", kurti: opt?.value ? opt.dataset.name : undefined, set_type: val("type") || undefined });
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  };

  return (
    <form onSubmit={submit}>
      <div className="row2">
        <label>Name<input ref={name} name="name" required autoComplete="name" placeholder="Your name" /></label>
        <label><span>Bust (inch) <small className="opt">optional</small></span><input name="bust" inputMode="decimal" placeholder="e.g. 36" /></label>
      </div>
      <fieldset>
        <legend>Which kurti?</legend>
        <div className="picks">
          {options.map(k => (
            <label className="pick" key={k.slug}>
              <input type="radio" name="kurti" value={k.ig ?? k.slug} data-name={k.name} />
              <img src={k.thumb} alt="" width={240} height={360} loading="lazy" decoding="async" />
              <span>{k.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>Set or kurti only?
        <select name="type" defaultValue="">
          <option value="">-</option>
          <option>Kurti only</option>
          <option>Kurti + Plazo</option>
          <option>Kurti + Pants</option>
        </select>
      </label>
      <label>Message<textarea name="message" placeholder="Price, colour, delivery... ask anything" /></label>
      <button className="btn btn-wa" type="submit"><svg aria-hidden="true"><use href="#wa" /></svg>Send on WhatsApp</button>
      <p className="note">WhatsApp opens with your message ready. You just tap send.</p>
    </form>
  );
}
