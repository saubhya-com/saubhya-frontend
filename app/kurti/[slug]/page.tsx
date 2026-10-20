import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FAQ, SITE, kurtis, price, wa } from "@/data/site";
import { Icon, Pic } from "@/components/Pic";
import StickyAsk from "@/components/StickyAsk";
import OrderForm from "@/components/OrderForm";
import { COPY, SIZES } from "@/data/order";
import { SiteFooter, SiteHeader, SoldOut, Sprite, WaDot, ext } from "@/components/Chrome";

// One page per kurti (data/kurtis.json), so each piece has its own URL, title and Product data for Google and for
// answer engines; the home page only had #anchors. Same claims as the home page FAQ, nothing new, no prices.
export const dynamicParams = false;
export const generateStaticParams = () => kurtis.map(k => ({ slug: k.slug }));

type Props = { params: Promise<{ slug: string }> };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// the questions that matter before asking about one kurti: price, size, washing, payment, delivery, real video
const ASKED = ["How much", "How do I choose", "Do the kurtis fade", "Is cash on delivery", "Do you deliver", "Can I see a real video"];
const QUESTIONS = FAQ.filter(([q]) => ASKED.some(a => q.startsWith(a)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const k = kurtis.find(k => k.slug === slug);
  if (!k) return {};
  const title = `${k.title} in Nepal | Saubhya`;
  // <=155 chars so Google shows it whole
  const description = `${k.desc} Size by bust, delivery all over Nepal.`;
  const images = [{ url: `/${k.img}`, alt: k.alt }];
  return {
    title, description, alternates: { canonical: `/kurti/${k.slug}` },
    openGraph: { type: "website", siteName: "Saubhya", locale: "en_NP", url: `/kurti/${k.slug}`, title, description, images },
    twitter: { card: "summary_large_image", title, description, images: [`/${k.img}`] },
  };
}

export default async function KurtiPage({ params }: Props) {
  const { slug } = await params;
  const k = kurtis.find(k => k.slug === slug);
  if (!k) notFound();
  const url = `${SITE}/kurti/${k.slug}`;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product", "@id": `${url}#product`, name: k.title, url, image: `${SITE}/${k.img}`, description: k.desc,
        color: k.colour, material: "Cotton viscose", category: "Clothing > Kurtis",
        brand: { "@type": "Brand", name: "Saubhya" }, ...(k.soldOut && { offers: { "@type": "Offer", availability: "https://schema.org/SoldOut" } }), audience: { "@type": "PeopleAudience", suggestedGender: "female" },
      },
      {
        "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Saubhya", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Kurtis", item: `${SITE}/#collection` },
          { "@type": "ListItem", position: 3, name: k.title, item: url },
        ],
      },
    ],
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Sprite />
      <SiteHeader home={false} />

      <main id="top">
        <section className="detail" id="kurti" aria-labelledby="kurti-h">
          <div className="wrap">
            <figure>
              {k.soldOut
                ? <><Pic name={k.photo} alt={k.alt} sizes="(min-width: 900px) 45vw, 100vw" eager /><SoldOut /></>
                : <a href={price(k)} {...ext} aria-label={`Ask the price of ${k.name} on WhatsApp`}>
                    <Pic name={k.photo} alt={k.alt} sizes="(min-width: 900px) 45vw, 100vw" eager /><WaDot />
                  </a>}
            </figure>
            <div>
              {/* a <p>, not <nav>: the header's "nav a" rules hide nav links on phones */}
              <p className="crumbs">
                <a href="/">Saubhya</a> / <a href="/#collection">Kurtis</a> / <span aria-current="page">{k.name}</span>
              </p>
              <h1 id="kurti-h">{k.title}</h1>
              <p className="lede">{k.desc} Handpicked by Saubhya and delivered all over Nepal.</p>
              <dl className="facts">
                <div><dt>Colour</dt><dd>{cap(k.colour)}</dd></div>
                <div><dt>Fabric</dt><dd>Cotton viscose: light, soft, breathable</dd></div>
                <div><dt>Details</dt><dd>{cap(k.detail)}</dd></div>
                <div><dt>Size</dt><dd>By bust, usually 38 to 46</dd></div>
                <div><dt>Kurti or set</dt><dd>Kurti only, with plazo, or with pants</dd></div>
                <div><dt>Payment</dt><dd>Part in advance, the rest on delivery</dd></div>
              </dl>
              <div className="ctas">
                {k.soldOut
                  ? <a className="btn btn-wa" href={wa(`Hi Saubhya, ${k.name} is sold out. Do you have something similar?`)} {...ext}><Icon id="wa" />Ask for something similar</a>
                  : <><a className="btn btn-main" href="#order">Order this kurti <Icon id="arrow" /></a>
                      <a className="btn btn-wa" href={price(k)} {...ext}><Icon id="wa" />Ask the price on WhatsApp</a></>}
                {k.ig && <a className="more" href={k.ig} {...ext}>See it on Instagram <Icon id="arrow" /></a>}
              </div>
            </div>
          </div>
        </section>

        {/* self-serve order form (components/OrderForm.tsx); sold-out kurtis can't be ordered, so they don't get one */}
        {!k.soldOut && (
          <section className="order-sec" id="order" aria-labelledby="order-h">
            <div className="wrap">
              <div className="order-head">
                <h2 id="order-h">{COPY.heading}</h2>
                <p className="lede">{COPY.lede}</p>
              </div>
              <div className="order-box">
                <OrderForm slug={k.slug} name={k.name} ig={k.ig} sizes={k.sizes ?? SIZES} url={url} />
              </div>
            </div>
          </section>
        )}

        <section className="faq" id="faq" aria-labelledby="faq-h">
          <div className="wrap">
            <h2 id="faq-h">Before you order</h2>
            <div className="list">
              {QUESTIONS.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </div>
        </section>

        <section id="more" aria-labelledby="more-h">
          <div className="wrap">
            <div className="head">
              <h2 id="more-h">More kurtis</h2>
              <a className="more" href="/#collection">See the whole collection <Icon id="arrow" /></a>
            </div>
            <div className="grid">
              {kurtis.filter(o => o.slug !== k.slug).map(o => (
                <article className="card" key={o.slug}>
                  <a className="ph" href={`/kurti/${o.slug}`} aria-label={o.title}>
                    <Pic name={o.photo} alt={o.alt} sizes="(min-width: 900px) 33vw, 50vw" />{o.soldOut && <SoldOut />}
                  </a>
                  <h3><a href={`/kurti/${o.slug}`}>{o.name}</a></h3>
                  <p>{cap(o.colour)}, {o.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter home={false} />
      <StickyAsk href={k.soldOut ? wa(`Hi Saubhya, ${k.name} is sold out. Do you have something similar?`) : price(k)} hide="#kurti .ctas, #order, footer" />
    </>
  );
}
