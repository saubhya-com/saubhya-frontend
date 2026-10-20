"use client";
import { useRef, useState, type FormEvent } from "react";
import { WA, wa } from "@/data/site";
import {
  COPY, DISTRICTS, NOT_SURE, ORDER_ENDPOINT, OUTSIDE, SETS, normalisePhone, outsideValley, validPhone,
} from "@/data/order";
import { track } from "./Analytics";

type Props = { slug: string; name: string; ig?: string; sizes: string[]; url: string };
type Field = keyof typeof COPY.errors;
type Status = "idle" | "sending" | "done" | "error";

// Self-serve order form on a kurti page (not shown for sold-out kurtis). With ORDER_ENDPOINT set it posts the order to
// the Apps Script web app, which appends a row to the "Web orders" tab; without one, or when that post fails, the same
// order goes out as a WhatsApp message. Outside the Kathmandu Valley the order is not taken: the form offers WhatsApp.
export default function OrderForm({ slug, name, ig, sizes, url }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [size, setSize] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [waText, setWaText] = useState("");
  const [phone, setPhone] = useState("");
  const outside = outsideValley(district, area);

  const read = () => {
    const f = new FormData(form.current!);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    return {
      size: val("size"), bust: val("bust"), set: val("set"), name: val("name"), phone: val("phone"),
      district: val("district"), area: val("area"), note: val("note"), hp: val("website"),
    };
  };

  const check = (o: ReturnType<typeof read>) => {
    const e: Partial<Record<Field, string>> = {};
    if (!o.size) e.size = COPY.errors.size;
    else if (o.size === NOT_SURE && !(Number(o.bust) >= 26 && Number(o.bust) <= 60)) e.bust = COPY.errors.bust;
    if (!o.set) e.set = COPY.errors.set;
    if (!o.name) e.name = COPY.errors.name;
    if (!validPhone(o.phone)) e.phone = COPY.errors.phone;
    if (!o.district) e.district = COPY.errors.district;
    if (!o.area) e.area = COPY.errors.area;
    return e;
  };

  // the team's own sheet format: "Red Bell + plazo · 40"; no size yet -> "· ? (bust 36)"
  const kurtiLine = (o: ReturnType<typeof read>) => {
    const set = SETS.find(s => s.value === o.set);
    const sz = o.size === NOT_SURE ? `? (bust ${o.bust})` : o.size;
    return `${name} ${set?.sheet ?? ""} · ${sz}`.replace(/\s+/g, " ");
  };

  const message = (o: ReturnType<typeof read>) => [
    "Hi Saubhya, I'd like to order this kurti:",
    `Kurti: ${name} (${SETS.find(s => s.value === o.set)?.label})`,
    `Size: ${o.size === NOT_SURE ? `not sure, bust ${o.bust} inch` : o.size}`,
    `Name: ${o.name}`,
    `Number: ${normalisePhone(o.phone)}`,
    `Location: ${o.area}, ${o.district}`,
    ...(o.note ? [`Note: ${o.note}`] : []),
    ig ?? url,
  ].join("\n");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const o = read();
    const errs = check(o);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (outsideValley(o.district, o.area)) return;
    const params = { kurti: name, size: o.size, set_type: o.set, district: o.district };
    const text = message(o);
    setWaText(text);
    setPhone(normalisePhone(o.phone));

    if (!ORDER_ENDPOINT) {
      track("order_submit", { ...params, method: "whatsapp" });
      track("whatsapp_click", { section: "order_form", link_text: COPY.submitWa, kurti: name });
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      return;
    }

    setStatus("sending");
    try {
      // text/plain keeps it a "simple" request (no CORS preflight, which Apps Script can't answer)
      const res = await fetch(ORDER_ENDPOINT, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          slug, kurti: kurtiLine(o), kurtiName: name, size: o.size === NOT_SURE ? "" : o.size, bust: o.bust,
          set: SETS.find(s => s.value === o.set)?.label, name: o.name, phone: normalisePhone(o.phone),
          district: o.district, area: o.area, note: o.note, page: url, website: o.hp,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      track("order_submit", { ...params, method: "sheet" });
      setStatus("done");
    } catch {
      track("order_submit", { ...params, method: "sheet", result: "error" });
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div className="order-msg" role="status">
        <p className="order-title">{COPY.doneTitle}</p>
        <p>{COPY.doneText(phone)}</p>
      </div>
    );
  }

  const err = (k: Field) => errors[k] && <span className="err" id={`o-${k}-err`}>{errors[k]}</span>;
  const desc = (k: Field, hint?: string) => [errors[k] && `o-${k}-err`, hint].filter(Boolean).join(" ") || undefined;

  return (
    <form ref={form} className="order" onSubmit={submit} noValidate onChange={e => {
      // a field's error goes as soon as she changes that field
      const n = (e.target as unknown as HTMLInputElement).name as Field;
      if (errors[n] || (n === "size" && errors.bust)) setErrors(({ [n]: _, ...rest }) => n === "size" ? { ...rest, bust: undefined } : rest);
    }}>
      <fieldset aria-describedby={desc("size")}>
        <legend>{COPY.size}</legend>
        <div className="chips">
          {[...sizes, NOT_SURE].map(s => (
            <label className="chip" key={s}>
              <input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} />
              <span>{s === NOT_SURE ? COPY.notSure : s}</span>
            </label>
          ))}
        </div>
        {err("size")}
      </fieldset>
      {size === NOT_SURE && (
        <label>{COPY.bust}
          <input name="bust" inputMode="decimal" placeholder="e.g. 36" aria-invalid={!!errors.bust} aria-describedby={desc("bust", "o-bust-hint")} />
          <small className="hint" id="o-bust-hint">{COPY.bustHint}</small>
          {err("bust")}
        </label>
      )}

      <fieldset aria-describedby={desc("set")}>
        <legend>{COPY.set}</legend>
        <div className="chips">
          {SETS.map(s => (
            <label className="chip" key={s.value}>
              <input type="radio" name="set" value={s.value} data-name={s.label} />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
        {err("set")}
      </fieldset>

      <div className="row2">
        <label>{COPY.name}
          <input name="name" autoComplete="name" maxLength={80} aria-invalid={!!errors.name} aria-describedby={desc("name")} />
          {err("name")}
        </label>
        <label>{COPY.phone}
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="98XXXXXXXX"
            aria-invalid={!!errors.phone} aria-describedby={desc("phone", "o-phone-hint")} />
          <small className="hint" id="o-phone-hint">{COPY.phoneHint}</small>
          {err("phone")}
        </label>
      </div>

      <fieldset aria-describedby={desc("district", "o-valley")}>
        <legend>{COPY.district}</legend>
        <div className="chips">
          {[...DISTRICTS, OUTSIDE].map(d => (
            <label className="chip" key={d}>
              <input type="radio" name="district" value={d} checked={district === d} onChange={() => setDistrict(d)}
                data-name={d === OUTSIDE ? "Outside valley" : d} />
              <span>{d === OUTSIDE ? COPY.outsideOption : d}</span>
            </label>
          ))}
        </div>
        <small className="hint" id="o-valley">{COPY.valleyNote}</small>
        {err("district")}
      </fieldset>


      <label>{COPY.area}
        <input name="area" autoComplete="street-address" maxLength={160} placeholder={COPY.areaPlaceholder} value={area}
          onChange={e => setArea(e.target.value)} aria-invalid={!!errors.area} aria-describedby={desc("area")} />
        {err("area")}
      </label>

      {outside ? (
        <div className="order-msg outside" role="status">
          <p className="order-title">{COPY.outsideTitle}</p>
          <p>{COPY.outsideText}</p>
          <a className="btn btn-wa" href={wa(`Hi Saubhya, I'd like to order ${name}. I'm outside the Kathmandu Valley${area ? ` (${area})` : ""}.`)}
            target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa" /></svg>{COPY.outsideCta}</a>
        </div>
      ) : null}

      <label><span>{COPY.note} <small className="opt">{COPY.optional}</small></span>
        <textarea name="note" maxLength={300} placeholder={COPY.notePlaceholder} />
      </label>

      {/* honeypot: hidden from people, bots fill it; the Apps Script drops any order that has it */}
      <label className="hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>

      {!outside && (
        <>
          {status === "error" && (
            <div className="order-msg" role="alert">
              <p className="order-title">{COPY.errorTitle}</p>
              <p>{COPY.errorText}</p>
              <a className="btn btn-wa" href={`https://wa.me/${WA}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener">
                <svg aria-hidden="true"><use href="#wa" /></svg>{COPY.submitWa}</a>
            </div>
          )}
          <button className={ORDER_ENDPOINT ? "btn btn-main" : "btn btn-wa"} type="submit" disabled={status === "sending"}>
            {!ORDER_ENDPOINT && <svg aria-hidden="true"><use href="#wa" /></svg>}
            {status === "sending" ? COPY.sending : ORDER_ENDPOINT ? COPY.submit : COPY.submitWa}
          </button>
          <p className="note">{ORDER_ENDPOINT ? COPY.payNote : COPY.waNote}</p>
        </>
      )}
    </form>
  );
}
