import { preload } from "react-dom";
import { DESCRIPTION, FAQ, HOW_TO, PHONE, REVIEWS, SAME_AS, SITE, SLIDES, WA_HELLO, kurtis, wa, type Kurti } from "@/data/site";
import { Icon, Pic, srcset, ver } from "@/components/Pic";
import Hero from "@/components/Hero";
import ContactForm from "@/components/ContactForm";
import ScratchCard from "@/components/ScratchCard";
import AutoScroll from "@/components/AutoScroll";
import AfterLoad from "@/components/AfterLoad";

const IG = "https://www.instagram.com/saubhya.np";
const TT = "https://www.tiktok.com/@saubhya.np";
// the gliding photo strip in the Instagram section: our own HD shots, each opens that kurti's Instagram post
const REEL = [
  ["purple-tonal-kurti-outdoor", "Purple Tonal"], ["blush-lilac-kurti-smile", "Blush Lilac"], ["navy-garden-kurti", "Navy Garden"],
  ["mauve-yoke-kurti", "Mauve Yoke"], ["royal-blue-tonal-kurti-hero", "Royal Blue Tonal"], ["lilac-vine-kurti", "Lilac Vine"],
] as const;
// the hero frame is min(86%, 440px) on phones and at most 520px on desktop (globals.css .hero-frame)
const HERO_SIZES = "(max-width: 900px) min(86vw, 440px), 520px";
const ext = { target: "_blank", rel: "noopener" } as const;
const ig = (slug: string) => kurtis.find(k => k.slug === slug)?.ig ?? IG;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function jsonLd() {
  const graph = [
    {
      "@type": "OnlineStore", "@id": `${SITE}/#store`, name: "Saubhya", alternateName: ["saubhya.np", "सौभ्य"],
      url: `${SITE}/`, logo: { "@type": "ImageObject", url: `${SITE}/images/icon-512.png`, width: 512, height: 512 },
      image: `${SITE}/images/hq/purple-tonal-kurti-outdoor.jpg`, slogan: "Premium embroidery kurtis from Nepal",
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
      name: "Kurti in Nepal: Handpicked Cotton Kurtis & Kurti Sets | Saubhya",
      isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#store` },
      primaryImageOfPage: `${SITE}/images/hq/purple-tonal-kurti-outdoor.jpg`, inLanguage: "en-NP",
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
          "@type": "Product", "@id": `${SITE}/#${k.slug}`, name: k.title, url: `${SITE}/#${k.slug}`,
          image: `${SITE}/${k.img}`, description: k.desc, color: k.colour, material: "Cotton viscose",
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

function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="wa" viewBox="0 0 24 24"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.03" /></symbol>
      <symbol id="user" viewBox="0 0 24 24"><path fill="currentColor" d="M12 12.2a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2Zm0 2.1c-4.4 0-8.3 2.3-8.3 5.3V21h16.6v-1.4c0-3-3.9-5.3-8.3-5.3Z" /></symbol>
      <symbol id="ig" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="2" d="M7 2.5h10A4.5 4.5 0 0 1 21.5 7v10a4.5 4.5 0 0 1-4.5 4.5H7A4.5 4.5 0 0 1 2.5 17V7A4.5 4.5 0 0 1 7 2.5Z" /><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor" /></symbol>
      <symbol id="tt" viewBox="0 0 24 24"><path fill="currentColor" d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.4 6.4 0 1 0 5.4 6.3V8.6a8 8 0 0 0 4.7 1.5V6.7a4.7 4.7 0 0 1-4.7-4.7Z" /></symbol>
      <symbol id="arrow" viewBox="0 0 16 16"><path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></symbol>
      <symbol id="heart" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 3 4.5 6.9 4.5c2.2 0 3.7 1.2 5.1 3 1.4-1.8 2.9-3 5.1-3 3.9 0 6 4 4.5 7.3C19.5 16.4 12 21 12 21Z" /></symbol>
      <symbol id="close" viewBox="0 0 16 16"><path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" strokeWidth="1.4" /></symbol>
    </svg>
  );
}

export default function Page() {
  const first = SLIDES[0].pic;
  // same srcset + sizes as the hero <img>, so the browser preloads the exact file the page then uses
  preload(ver(`/images/hq/${first}-800.webp`), { as: "image", type: "image/webp", fetchPriority: "high", imageSizes: HERO_SIZES, imageSrcSet: srcset(first) });
  const byName = new Map(kurtis.map(k => [k.name, k]));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <Sprite />

      <header id="hdr" className="on-plum">
        <div className="wrap">
          <a className="brand" href="/" aria-label="Saubhya home"><img src="/images/logo-dark-192.png" alt="Saubhya logo" width={182} height={192} /></a>
          <nav aria-label="Main">
            <a href="#collection">Shop</a>
            <a href="#lookbook">Lookbook</a>
            <a href="#faq">FAQ</a>
            <a className="wa-link" href="#contact"><Icon id="wa" />Order now</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <Hero slides={SLIDES.map((s, n) => ({ name: s.name, pic: <Pic name={s.pic} alt={s.alt} sizes={HERO_SIZES} eager={n === 0} /> }))}>
          <p className="display">Just <span className="script">You.</span></p>
          <h1>Premium embroidery kurtis from Nepal</h1>
          <p className="sub">Handpicked, one at a time. Shipping all over Nepal.</p>
          <div className="ctas">
            <a className="btn btn-wa" href="#contact"><Icon id="wa" />Message us</a>
            <a className="more" href="#collection">See the collection <Icon id="arrow" /></a>
          </div>
        </Hero>

        <section id="lookbook" aria-labelledby="look-h">
          <div className="wrap">
            <div className="head">
              <h2 id="look-h">No occasion needed.</h2>
              <p className="lede">You don&apos;t need an occasion to look good. At home, at the office, out for tea.</p>
            </div>
            <div className="look">
              <figure><a href={ig("purple-tonal")} {...ext} aria-label="Purple Tonal on Instagram"><AfterLoad><Pic name="purple-tonal-kurti-gate-front" alt="Purple embroidered cotton kurti, worn by a garden gate" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad></a><figcaption>Purple Tonal</figcaption></figure>
              <figure><a href={ig("lilac-vine")} {...ext} aria-label="Lilac Vine on Instagram"><AfterLoad><Pic name="lilac-vine-kurti-front" alt="Lilac kurti with grey-mauve embroidery and side vine panels, worn in a garden" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad></a><figcaption>Lilac Vine</figcaption></figure>
              <figure><a href={ig("navy-garden")} {...ext} aria-label="Navy Garden on Instagram"><AfterLoad><Pic name="navy-garden-kurti-front" alt="Navy kurti with multicolour floral embroidery and balloon sleeves" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad></a><figcaption>Navy Garden</figcaption></figure>
              <figure><a href={ig("blue-notch")} {...ext} aria-label="Blue Notch on Instagram"><AfterLoad><Pic name="blue-notch-kurti-front" alt="Blue kurti with white embroidery and a notch neck" sizes="(min-width: 900px) 24vw, 50vw" /></AfterLoad></a><figcaption>Blue Notch</figcaption></figure>
            </div>
            <AutoScroll target=".look" />
          </div>
        </section>

        <section className="detail" aria-labelledby="detail-h">
          <div className="wrap">
            <figure><AfterLoad><Pic name="blush-lilac-kurti-smile-front" alt="Blush lilac cotton kurti with pink floral embroidery on the notch neck and cuffs" sizes="(min-width: 900px) 45vw, 100vw" /></AfterLoad></figure>
            <div>
              <h2 id="detail-h">Looks dressy. Feels <em>effortless</em>.</h2>
              <p className="lede">Light and soft for a full day, pretty enough for the office.</p>
              <dl className="facts">
                <div><dt>Cotton viscose</dt><dd>Light, soft, breathable</dd></div>
                <div><dt>Doesn&apos;t fade</dt><dd>Doesn&apos;t shrink either</dd></div>
                <div><dt>Relaxed fit</dt><dd>Flowy, full day comfortable</dd></div>
                <div><dt>Kurti or set</dt><dd>With plazo or pants</dd></div>
              </dl>
              <a className="more" href="#collection">See the collection <Icon id="arrow" /></a>
            </div>
          </div>
        </section>

        <section id="collection" aria-labelledby="collection-h">
          <div className="wrap">
            <div className="head">
              <h2 id="collection-h">Embroidered short kurtis</h2>
              <p className="lede">Kurti only, kurti + plazo, or kurti + pants set. Want the price? Send us a DM.</p>
            </div>
            <div className="grid">
              {kurtis.map(k => (
                <article className="card" id={k.slug} key={k.slug}>
                  <a className="ph" href={k.ig} {...ext} aria-label={`${k.name} on Instagram`}><CardImg k={k} /></a>
                  <h3>{k.name}</h3>
                  <p>{cap(k.colour)}, {k.detail}</p>
                  <a className="more" href={wa(`Hi Saubhya, I'd like the price of this kurti: ${k.name}\n${k.ig}`)} {...ext}>
                    Ask the price<span className="sr"> about {k.name}</span> <Icon id="arrow" />
                  </a>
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
              <p>Every piece is picked one at a time for one detail: the embroidery, the fabric, or how it sits. Most of our kurtis are light, breathable cotton viscose with a relaxed, flowy fit. They don&apos;t fade and don&apos;t shrink after washing. Made for wearing again and again, not for one party.</p>
              <p>Buy a kurti on its own, as a kurti + plazo set, or as a kurti + pants set. We also carry Pakistani 3-piece sets and mul cotton 3-piece sets. Order on WhatsApp, <a href={IG} {...ext}>Instagram</a> or <a href={TT} {...ext}>TikTok</a>.</p>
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
                  <span className="ph"><Pic name="blush-lilac-kurti-smile-front" alt="Photo the customer sent: the Blush Lilac kurti" sizes="190px" /></span>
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
                <ContactForm options={kurtis.map(({ slug, name, ig, thumb }) => ({ slug, name, ig, thumb: ver(`/${thumb}`) }))} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="on-dark">
        <div className="wrap">
          <div className="foot-top">
            <p className="display">Premium embroidery <span className="script">kurtis.</span></p>
            <div className="foot-links">
              <a href={IG} {...ext}>Instagram</a>
              <a href={TT} {...ext}>TikTok</a>
              <a href="#contact">WhatsApp</a>
            </div>
          </div>
          <div className="foot-bot">
            <img src="/images/logo-light-192.png" alt="Saubhya" width={182} height={192} loading="lazy" />
            <span>© {new Date().getFullYear()} Saubhya · Handpicked kurtis, delivered all over Nepal</span>
          </div>
        </div>
      </footer>

      <ScratchCard bg={<Pic name="purple-tonal-kurti-gate-front" alt="" sizes="40vw" />} />
    </>
  );
}
