import { preload } from "react-dom";
import { DESCRIPTION, FAQ, HOW_TO, IG, PHONE, REVIEWS, SAME_AS, SITE, SLIDES, TT, WA_ASK, WA_HELLO, kurtis, price, type Kurti } from "@/data/site";
import { Icon, Pic, srcset, ver } from "@/components/Pic";
import Hero from "@/components/Hero";
import ContactForm from "@/components/ContactForm";
import AutoScroll from "@/components/AutoScroll";
import AfterLoad from "@/components/AfterLoad";
import StickyAsk from "@/components/StickyAsk";
import { SiteFooter, SiteHeader, SoldOut, Sprite, WaDot, ext } from "@/components/Chrome";

// the gliding photo strip in the Instagram section: our own HD shots, each opens that kurti's Instagram post
// (the only photos that still do: every other kurti photo opens WhatsApp with that kurti's price question ready)
const REEL = [
  ["green-pheran-kurti-front", "Green Pheran"], ["purple-pheran-kurti-front", "Purple Pheran"], ["wine-pheran-kurti-front", "Wine Pheran"],
  ["mustard-woolen-kurti-front", "Mustard Woolen"], ["teal-woolen-kurti-front", "Teal Woolen"],
  ["red-floral-kurti-front", "Red Floral"], ["royal-blue-tonal-kurti-front", "Royal Blue Tonal"], ["red-bell-kurti-front", "Red Bell"],
  ["red-garden-kurti-front", "Red Garden"],
  ["red-yoke-kurti-front", "Red Yoke"], ["navy-bloom-kurti-front", "Navy Bloom"], ["ivory-rose-kurti-front", "Ivory Rose"],
  ["plum-star-kurti-front", "Plum Star"], ["ivory-notch-kurti-front", "Ivory Notch"],
  ["sand-vine-kurti-front", "Sand Vine"], ["peach-chikan-kurti-front", "Peach Chikan"],
] as const;
// the hero frame is min(86%, 440px) on phones and at most 520px on desktop (globals.css .hero-frame)
const HERO_SIZES = "(max-width: 900px) min(86vw, 440px), 520px";
const ask = (name: string) => { const k = kurtis.find(k => k.name === name); return k ? price(k) : WA_ASK; };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// shown above the kurti grid: the answers people open the FAQ for (fabric, size, payment, delivery) and one customer DM,
// because only 17% of visitors scroll as far as the FAQ and 37% as far as the reviews (Clarity scroll map, Oct 2026).
// Same claims as data/site.ts FAQ, nothing new.
const FACTS = ["Cotton viscose", "Usually bust 38 to 46", "Part cash on delivery", "Delivery all over Nepal"];
const TOP_REVIEW = (REVIEWS.find(([text]) => text.startsWith("These kurtis are so soft")) ?? REVIEWS[0])[0];

function jsonLd() {
  const graph = [
    {
      "@type": "OnlineStore", "@id": `${SITE}/#store`, name: "Saubhya", alternateName: ["saubhya.np", "सौभ्य"],
      url: `${SITE}/`, logo: { "@type": "ImageObject", url: `${SITE}/images/icon-512.png`, width: 512, height: 512 },
      image: `${SITE}/images/hq/red-yoke-kurti.jpg`, slogan: "Premium embroidery kurtis from Nepal",
      description: DESCRIPTION, telephone: PHONE, sameAs: SAME_AS, currenciesAccepted: "NPR",
      areaServed: { "@type": "Country", name: "Nepal" },
      contactPoint: {
        "@type": "ContactPoint", telephone: PHONE, url: WA_HELLO, contactType: "sales",
        contactOption: "WhatsApp", areaServed: "NP", availableLanguage: ["ne", "en"],
      },
      potentialAction: { "@type": "OrderAction", name: "Order a kurti on WhatsApp", target: WA_HELLO },
      knowsAbout: ["kurti", "short kurti", "cotton kurti", "embroidered kurti", "office wear kurti", "kurti set", "kurti plazo set", "kurti pants set", "Pakistani 3 piece set", "mul cotton set"],
      hasOfferCatalog: {
        "@type": "OfferCatalog", name: "Saubhya kurtis and kurti sets",
        itemListElement: ["Kurti only", "Kurti + plazo set", "Kurti + pants set", "Pakistani 3-piece set", "Mul cotton 3-piece set"]
          .map(name => ({ "@type": "Offer", itemOffered: { "@type": "Product", name, brand: { "@id": `${SITE}/#store` } } })),
      },
    },
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Saubhya", inLanguage: "en-NP", publisher: { "@id": `${SITE}/#store` } },
    {
      "@type": "WebPage", "@id": `${SITE}/#webpage`, url: `${SITE}/`,
      name: "Kurti in Nepal: Handpicked Cotton Kurtis & Sets | Saubhya",
      isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#store` },
      primaryImageOfPage: `${SITE}/images/hq/red-yoke-kurti.jpg`, inLanguage: "en-NP",
      description: DESCRIPTION,
      // what voice assistants and answer engines should read out
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["#about .first", "#contact .lede", "#faq summary"] },
      significantLink: [`${SITE}/#collection`, `${SITE}/#contact`, `${SITE}/#faq`],
      dateModified: new Date().toISOString().slice(0, 10),
    },
    {
      "@type": "ItemList", name: "Saubhya embroidered short kurtis", numberOfItems: kurtis.length,
      itemListElement: kurtis.map((k, i) => ({
        "@type": "ListItem", position: i + 1, item: {
          "@type": "Product", "@id": `${SITE}/kurti/${k.slug}#product`, name: k.title, url: `${SITE}/kurti/${k.slug}`,
          image: `${SITE}/${k.img}`, description: k.desc, color: k.colour, material: k.fabric,
          category: "Clothing > Kurtis", brand: { "@type": "Brand", name: "Saubhya" },
        },
      })),
    },
    {
      "@type": "HowTo", "@id": `${SITE}/#order`, name: "How to order a kurti from Saubhya on WhatsApp",
      description: "Order a Saubhya kurti or kurti set in Nepal through WhatsApp in four steps.",
      tool: [{ "@type": "HowToTool", name: "WhatsApp" }], supply: [{ "@type": "HowToSupply", name: "Your bust measurement in inches" }],
      step: HOW_TO.map(([name, text], i) => ({ "@type": "HowToStep", position: i + 1, name, text, url: `${SITE}/#contact` })),
    },
    {
      "@type": "FAQPage", "@id": `${SITE}/#faq`,
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

const CardImg = ({ k }: { k: Kurti }) => <Pic name={k.photo} alt={k.alt} sizes="(min-width: 900px) 33vw, 50vw" />;

export default function Page() {
  const first = SLIDES[0].pic;
  // same srcset + sizes as the hero <img>, so the browser preloads the exact file the page then uses
  preload(ver(`/images/hq/${first}-800.webp`), { as: "image", type: "image/webp", fetchPriority: "high", imageSizes: HERO_SIZES, imageSrcSet: srcset(first) });
  const byName = new Map(kurtis.map(k => [k.name, k]));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <Sprite />
      <SiteHeader />

      <main id="top">
        <Hero slides={SLIDES.map((s, n) => ({ name: s.name, href: ask(s.name), pic: <Pic name={s.pic} alt={s.alt} sizes={HERO_SIZES} eager={n === 0} /> }))}>
          <p className="display">Just <span className="script">You.</span></p>
          <h1>Premium embroidery kurtis from Nepal</h1>
          <p className="sub">Handpicked, one at a time. Shipping all over Nepal.</p>
          <div className="ctas">
            <a className="btn btn-main" href="#collection">See the collection <Icon id="arrow" /></a>
            <a className="more" href={WA_ASK} {...ext}><Icon id="wa" />Ask the price on WhatsApp</a>
          </div>
        </Hero>

        <section id="lookbook" aria-labelledby="look-h">
          <div className="wrap">
            <div className="head">
              <h2 id="look-h">No occasion needed.</h2>
              <p className="lede">You don&apos;t need an occasion to look good. At home, at the office, out for tea.</p>
            </div>
            <div className="look">
              <figure><a href={ask("Red Yoke")} {...ext} aria-label="Ask the price of Red Yoke on WhatsApp"><AfterLoad><Pic name="red-yoke-kurti-front" alt="Smiling woman in a red kurti with a white embroidered V-yoke and white pants" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad><WaDot /></a><figcaption>Red Yoke</figcaption></figure>
              <figure><a href={ask("Navy Bloom")} {...ext} aria-label="Ask the price of Navy Bloom on WhatsApp"><AfterLoad><Pic name="navy-bloom-kurti-front" alt="Navy kurti with blue floral embroidery on the notch neck and bell sleeves, worn with white pants" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad><WaDot /></a><figcaption>Navy Bloom</figcaption></figure>
              <figure><a href={ask("Ivory Rose")} {...ext} aria-label="Ask the price of Ivory Rose on WhatsApp"><AfterLoad><Pic name="ivory-rose-kurti-front" alt="Ivory kurti with pink floral embroidery on the V-neck and bell sleeves" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad><WaDot /></a><figcaption>Ivory Rose</figcaption></figure>
              <figure><a href={ask("Plum Star")} {...ext} aria-label="Ask the price of Plum Star on WhatsApp"><AfterLoad><Pic name="plum-star-kurti-front" alt="Plum kurti with white star embroidery on the yoke, worn with white pants" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad><WaDot /></a><figcaption>Plum Star</figcaption></figure>
            </div>
            <AutoScroll target=".look" />
          </div>
        </section>

        <section id="collection" aria-labelledby="collection-h">
          <div className="wrap">
            <div className="head">
              <h2 id="collection-h">Embroidered short kurtis</h2>
              <p className="lede">Kurti only, kurti + plazo, or kurti + pants set. Want the price? Tap a kurti and ask us on WhatsApp.</p>
            </div>
            <div className="assure">
              <ul className="chips">{FACTS.map(f => <li key={f}>{f}</li>)}</ul>
              <p className="say">&ldquo;{TOP_REVIEW}&rdquo;<span>Saubhya customer, Instagram DM · <a href="#reviews">More reviews</a></span></p>
            </div>
            <div className="grid">
              {kurtis.map(k => (
                <article className="card" id={k.slug} key={k.slug}>
                  {k.soldOut
                    ? <a className="ph sold" href={`/kurti/${k.slug}`} aria-label={`${k.name}, sold out`}><CardImg k={k} /><SoldOut /></a>
                    : <a className="ph" href={price(k)} {...ext} aria-label={`Ask the price of ${k.name} on WhatsApp`}><CardImg k={k} /><WaDot /></a>}
                  <h3><a href={`/kurti/${k.slug}`}>{k.name}</a></h3>
                  <p>{cap(k.colour)}, {k.detail}</p>
                  {k.soldOut
                    ? <span className="btn ask sold-btn">Sold out</span>
                    : <a className="btn btn-wa ask" href={price(k)} {...ext}>
                        <Icon id="wa" />Ask price<span className="sr"> of {k.name}</span>
                      </a>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="reviews" id="reviews" aria-labelledby="reviews-h">
          <div className="wrap">
            <div className="head">
              <h2 id="reviews-h">From our DMs</h2>
              <div>
                <p className="lede">Real messages customers sent us after their parcel arrived, word for word. Many more in our Instagram review highlights.</p>
                <a className="more" href="https://www.instagram.com/stories/highlights/17882723988511038/" {...ext}>See all reviews <Icon id="arrow" /></a>
              </div>
            </div>
            <div className="rv-list">
              {REVIEWS.map(([text, who], i) => {
                const k = byName.get(who);
                return (
                  <figure className="rv" key={i} style={{ "--h": (i * 47) % 360 } as React.CSSProperties}>
                    <header><span className="av" aria-hidden="true"><svg><use href="#user" /></svg></span><div><b>Saubhya customer</b><small><Icon id="ig" />Instagram DM</small></div></header>
                    <div className="chat"><blockquote>{text}</blockquote><span className="heart" aria-hidden="true"><svg><use href="#heart" /></svg></span></div>
                    <figcaption>
                      {k && <img src={ver(`/${k.thumb}`)} alt={`${who} kurti`} width={240} height={360} loading="lazy" decoding="async" />}
                      <span>Bought<b>{who}</b></span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            <AutoScroll target=".rv-list" every={5000} />
          </div>
        </section>

        {/* below the collection and reviews: above them it was the least-read screen on the page and 7% of visitors
            left in it before reaching a single kurti (Clarity attention + scroll maps, Oct 2026) */}
        <section className="detail" aria-labelledby="detail-h">
          <div className="wrap">
            <figure><a href={ask("Ivory Notch")} {...ext} aria-label="Ask the price of Ivory Notch on WhatsApp"><AfterLoad><Pic name="ivory-notch-kurti-front" alt="Ivory kurti with pastel peach floral embroidery on the notch neck" sizes="(min-width: 900px) 45vw, 100vw" /></AfterLoad><WaDot /></a></figure>
            <div>
              <h2 id="detail-h">Looks dressy. Feels <em>effortless</em>.</h2>
              <p className="lede">Light and soft for a full day, pretty enough for the office.</p>
              <dl className="facts">
                <div><dt>Cotton viscose</dt><dd>Light, soft, breathable</dd></div>
                <div><dt>Doesn&apos;t fade</dt><dd>Doesn&apos;t shrink either</dd></div>
                <div><dt>Relaxed fit</dt><dd>Flowy, full day comfortable</dd></div>
                <div><dt>Kurti or set</dt><dd>With plazo or pants</dd></div>
              </dl>
              <a className="more" href={ask("Ivory Notch")} {...ext}>Ask the price of this kurti <Icon id="arrow" /></a>
            </div>
          </div>
        </section>

        <section className="about" id="about" aria-labelledby="about-h">
          <div className="wrap">
            {/* the brand mark, cut HD from ~/Documents/Saubhya/logo/logo_white_bg.png */}
            <div className="mark" aria-hidden="true">
              <img className="ghost" src="/images/mandala.webp" alt="" width={640} height={640} loading="lazy" decoding="async" />
              <img className="seal" src="/images/mandala.webp" alt="" width={640} height={640} loading="lazy" decoding="async" />
              <p className="word">Saubhya<span lang="ne">सौभ्य</span></p>
              <p className="tag">Premium embroidery kurtis · Nepal</p>
            </div>
            <div>
              <h2 id="about-h">What is <span className="script">Saubhya?</span></h2>
              <p className="first">A Nepali kurti brand for handpicked, embroidered short kurtis and kurti sets you wear every day, to the office and out, delivered all over Nepal.</p>
              <details>
                <summary>More about Saubhya</summary>
                <p>Every piece is picked one at a time for one detail: the embroidery, the fabric, or how it sits. Most of our kurtis are light, breathable cotton viscose with a relaxed, flowy fit. They don&apos;t fade and don&apos;t shrink after washing. Made for wearing again and again, not for one party.</p>
                <p>Buy a kurti on its own, as a kurti + plazo set, or as a kurti + pants set. We also carry Pakistani 3-piece sets and mul cotton 3-piece sets. Order on WhatsApp, <a href={IG} {...ext}>Instagram</a> or <a href={TT} {...ext}>TikTok</a>.</p>
              </details>
              <ul className="pillars">
                <li><b>Handpicked</b><span>One piece at a time</span></li>
                <li><b>Cotton viscose</b><span>No fading, no shrinking</span></li>
                <li><b>Packed by hand</b><span>Shipped all over Nepal</span></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="honest" id="honest" aria-labelledby="honest-h">
          <div className="wrap">
            <div>
              <h2 id="honest-h">Nervous about buying online? <span className="script">Fair enough.</span></h2>
              <p className="lede">Before you pay a rupee, ask us anything: the fit, the fabric, the colour in daylight. A real person replies.</p>
              <a className="btn btn-wa" href="#contact"><Icon id="wa" />Ask on WhatsApp</a>
            </div>
            {/* how a sale really goes on WhatsApp: she sends a photo, we check stock, ask her size, confirm the order */}
            <div className="wa-chat">
              <p className="sr">How a chat with Saubhya on WhatsApp usually goes:</p>
              <div className="wa-top" aria-hidden="true">
                <img src="/images/mandala.webp" alt="" width={40} height={40} loading="lazy" decoding="async" />
                <span><b>Saubhya</b><small>WhatsApp</small></span>
              </div>
              <div className="wa-msgs">
                <div className="out wa-vid">
                  <span className="ph"><Pic name="ivory-rose-kurti-front" alt="Photo the customer sent: the Ivory Rose kurti" sizes="190px" /></span>
                </div>
                <p className="out">Yo available cha?</p>
                <p className="in">Namaste maam 🤍 available cha</p>
                <p className="in">Maam ko size kati ho?</p>
                <p className="out">Bust 38</p>
                <p className="in">Size milayera dinchu maam ✨ order confirm garum?</p>
                <p className="out">Huss, confirm</p>
                <p className="in">Thank you maam 🤍 delivery address pathaunus na</p>
              </div>
            </div>
          </div>
        </section>

        <section className="faq" id="faq" aria-labelledby="faq-h">
          <div className="wrap">
            <h2 id="faq-h">Questions people ask us</h2>
            <div className="list">
              {FAQ.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </div>
        </section>

        <section className="insta" id="instagram" aria-labelledby="insta-h">
          <div className="wrap insta-head">
            <div>
              <h2 id="insta-h">See them <em>move</em>.</h2>
              <p className="lede">Try-on videos and new kurtis go up on Instagram and TikTok first. We&apos;re @saubhya.np on both.</p>
            </div>
            <div className="links">
              <a className="btn btn-ig" href={IG} {...ext}><Icon id="ig" />Instagram</a>
              <a className="btn btn-tt" href={TT} {...ext}><svg aria-hidden="true"><use href="#tt" /></svg>TikTok</a>
            </div>
          </div>
          {/* two identical halves (the list twice each) so the strip loops seamlessly, even on a 2560px screen */}
          <div className="reel">
            <div className="reel-track">
              {[0, 1].map(copy => [...REEL, ...REEL].map(([pic, name], n) => (
                <a key={`${copy}-${n}`} href={kurtis.find(k => k.name === name)?.ig ?? IG} {...ext}
                  aria-label={`${name} on Instagram`} aria-hidden={copy || n >= REEL.length ? true : undefined} tabIndex={copy || n >= REEL.length ? -1 : undefined}>
                  <img src={ver(`/images/hq/${pic}-800.webp`)} alt="" width={800} height={1200} loading="lazy" decoding="async" />
                  <span className="play" aria-hidden="true" /><span className="nm">{name}</span>
                </a>
              )))}
            </div>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-h">
          <div className="wrap">
            <div className="box">
              <div className="pitch">
                <p className="eyebrow"><Icon id="wa" />Order on WhatsApp</p>
                <h2 id="contact-h">Straight to <span className="script">WhatsApp.</span></h2>
                <p className="lede">Pick a kurti, add your bust size if you know it, and tap send. WhatsApp opens with your message ready, and Saubhya replies with the price, the right size and a real try-on video if you want one.</p>
              </div>
              <div className="steps-col">
                <h3 className="how">How to order</h3>
                <ol className="perks">
                  {HOW_TO.map(([name, text]) => <li key={name}><b>{name}</b>{text}</li>)}
                </ol>
                <address>
                  <span>Or message us directly</span>
                  <a href={WA_HELLO} {...ext}><Icon id="wa" />+977 976-8908134</a>
                </address>
              </div>
              <div className="inner">
                <ContactForm options={kurtis.filter(k => !k.soldOut).map(({ slug, name, ig, thumb }) => ({ slug, name, ig, thumb: ver(`/${thumb}`) }))} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyAsk href={WA_ASK} />
    </>
  );
}
