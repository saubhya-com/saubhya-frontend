import kurtiRows from "./kurtis.json";

export const SITE = "https://saubhya.com";
export const WA = "9779768908134";
export const PHONE = "+977-9768908134";
// Visitor tracking (components/Analytics.tsx). Empty = off. GA_ID: Google Analytics 4 "G-XXXXXXXXXX".
// CLARITY_ID: Microsoft Clarity project id (session recordings + heatmaps).
export const GA_ID = "G-QCTZDNWGE6";
export const CLARITY_ID = "ytk9u0336v";
export const SAME_AS = ["https://www.instagram.com/saubhya.np", "https://www.tiktok.com/@saubhya.np"];
export const DESCRIPTION =
  "Saubhya is a Nepali kurti brand that sells handpicked embroidered cotton viscose short kurtis " +
  "and kurti sets for daily and office wear, with delivery all over Nepal.";

export const wa = (text: string) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
export const WA_HELLO = wa("Hi Saubhya");
export const WA_ASK = wa("Hi Saubhya, I'd like to know a kurti's price.");
export const [IG, TT] = SAME_AS;

type KurtiRow = { slug: string; name: string; colour: string; detail: string; img: string; hq: string; ig?: string; soldOut?: boolean;
  kind?: string; fabric?: string; fabricNote?: string; set?: string };  // kind/fabric default: short kurti, cotton viscose
export type Kurti = KurtiRow & { fabric: string; fabricNote: string; set: string; title: string; desc: string; alt: string; thumb: string; photo: string };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Edit kurtis.json to add/remove/rename a kurti, then run make_images.py. Every kurti needs its own photo (`hq`, a
// master in ~/Documents/Saubhya/site_stills_1028c/masters, made by tools/stills_1028.py); never the List.xlsx sheet images (Rohan, 2026-10-06). The site shows the
// 2:3 "-front" crop: the whole kurti; her face only when she is really smiling, otherwise cut below the chin. No mic on the
// kurti: a kurti with no clean photo stays off the site (Rohan, 2026-10-28).
// 2026-10-28: the whole collection was replaced with the Oct 27 shoot kurtis (Rohan: "remove all and add all new ones").
export const kurtis: Kurti[] = (kurtiRows as KurtiRow[]).map(k => ({
  ...k,
  img: k.hq ? `images/hq/${k.hq}.jpg` : k.img,
  fabric: k.fabric ?? "Cotton viscose",
  fabricNote: k.fabricNote ?? "light, soft, breathable",
  set: k.set ?? "Kurti only, with plazo, or with pants",
  title: k.kind === "pheran" ? `Embroidered ${k.name}` : `${k.name} Embroidered Kurti`,
  desc: k.fabric ? `${cap(k.colour)} embroidered ${k.fabric.toLowerCase()} ${k.kind ?? "short kurti"}: ${k.detail}.`
    : `${cap(k.colour)} embroidered short kurti in cotton viscose: ${k.detail}.`,
  alt: `${k.name} embroidered ${k.fabric ? `${k.fabric.toLowerCase()} ${k.kind ?? "kurti"}` : "cotton kurti"}, ${k.detail}, Saubhya Nepal`,
  thumb: `images/thumbs/${k.slug}.webp`,
  photo: `${k.hq}-front`,
}));

// WhatsApp opens with the price question for that kurti written; the Instagram link tells us which piece she means
export const price = (k: Kurti) => wa(`Hi Saubhya, I'd like the price of this kurti: ${k.name}${k.ig ? `\n${k.ig}` : ""}`);

// Only claims from .claude/skills/saubhya/references/claims.md. No prices, no delivery charge/time, no exchange.
export const FAQ: [string, string][] = [
  ["Where can I buy kurtis online in Nepal?",
    "You can order handpicked embroidered kurtis and kurti sets from Saubhya on WhatsApp (+977 976-8908134), " +
    "Instagram or TikTok (@saubhya.np). Saubhya delivers all over Nepal."],
  ["How do I order a kurti from Saubhya?",
    "Send us a WhatsApp message with the kurti you like, your bust size, and whether you want the kurti only, " +
    "a kurti + plazo set or a kurti + pants set. We confirm your size, the total and delivery, then send the payment details."],
  ["How much does a Saubhya kurti cost?",
    "The price depends on the kurti and on whether you take the kurti only or a set. Ask on WhatsApp and we send " +
    "the price for that exact piece."],
  ["What fabric are Saubhya kurtis made of?",
    "Our embroidered short kurtis are cotton viscose: light, soft and breathable, good for daily and office wear. " +
    "Some sets use other fabrics such as mul cotton, so ask us the fabric of any piece and we tell you its exact name."],
  ["Do the kurtis fade or shrink after washing?",
    "No. Our cotton viscose kurtis don't fade and don't shrink after washing."],
  ["How do I choose my kurti size?",
    "Sizes go by bust, usually from 38 to 46 depending on the piece. Send us your bust measurement and we tell you " +
    "which size fits. The fit is relaxed and flowy; the model in our photos wears size 40 with a 36-inch bust."],
  ["Is cash on delivery available?",
    "Yes, partial cash on delivery: you pay part of the amount in advance and the rest when the parcel arrives. " +
    "Full cash on delivery is not available."],
  ["Do you deliver outside Kathmandu?",
    "Yes. Saubhya ships all over Nepal, and every parcel is packed by hand."],
  ["Can I see a real video of the kurti before I buy?",
    "Yes. Ask on WhatsApp and we send a real try-on video of the kurti, so you see it as it is, not only a photo."],
  ["Are Saubhya kurtis good for office wear?",
    "Yes. They are made for daily and office wear: light, comfortable for a full day and not shiny party wear."],
];

// How ordering works: the contact section, the HowTo schema and llms.txt all read from this.
export const HOW_TO: [string, string][] = [
  ["Pick a kurti", "Choose a kurti from the Saubhya collection on this site, Instagram or TikTok (@saubhya.np)."],
  ["Add your bust size", "Optional: measure your bust in inches and we tell you the size. Sizes usually go from 38 to 46 and the fit is relaxed and flowy."],
  ["Message on WhatsApp", `Send the kurti, your bust size and whether you want the kurti only, a kurti + plazo set or a kurti + pants set to ${PHONE} on WhatsApp. Ask for a real try-on video if you want one.`],
  ["Confirm and pay part in advance", "Saubhya confirms the price, your size and delivery. You pay part in advance and the rest on delivery, anywhere in Nepal."],
];

// Customer DMs from the @saubhya.np review highlights (Review, August, June & July, May), copied word for word, 2026-10-06.
// No names, no gift mentions. [text, what she bought]
export const REVIEWS: [string, string][] = [
  ["Heyy, I received my kurti and I absolutely love it. It fits perfectly just the way I wanted, and the material and " +
    "design are so beautiful. Your service was also incredibly fast & one of the best online shopping experiences I've had.",
    "3-piece set"],
  ["I really loved everything I ordered. Material super soft kasto ramro, Ani delivery pani super fast. " +
    "Designs haru pani ekdamai pretty.", "Rani Pink"],
  ["Kurthi ko quality is so good, expectations vanda ni ramroo", "Maroon V-neck"],
  ["The kurti is very pretty and the quality is good. I like quality of black kurthi more. " +
    "The fitting is perfect, and the color is also beautiful.", "Black Rose"],
  ["Ramro lagyo.. quality ramro xa.. size pani thikka vayo", "3-piece set"],
  ["These kurtis are so soft. I absolutely love the quality of your products", "Ivory Floral"],
  ["Yes quality ekdam ramro lagyo and service pani vaney jastai fast. Next time i will shop more", "3-piece set"],
  ["I got my parcel. Thank you so much, as size is perfect & the kurthi is so pretty..", "Maroon V-neck"],
  ["Hello sister i got the order hai kurthis ekdam pretty cha ekdam thikka fitting bhayoo haii loved theeeemm so much.. " +
    "Will shop moree", "Pink 3-piece set"],
  ["I've always loved your collection and I've purchased once before. Thank you for bringing such beautiful pieces.",
    "Returning customer"],
  ["Thank you for delivery such a beautiful piece...definitely ordering more in future", "Maroon V-neck"],
  ["I just checked the package. I loved the quality, it's really good. Will shop more in future", "Navy"],
];

// Hero carousel, in order: front-on, full-kurti photos only (side-on and sitting shots are left out). HD masters only
// (1080p or better): never the 720p Instagram-reel grabs (Rohan, 2026-10-06).
export const SLIDES = [
  { pic: "green-pheran-kurti-front", name: "Green Pheran", alt: "Deep green woolen pheran with multicolour embroidery on the neck and sleeves" },
  { pic: "teal-woolen-kurti-front", name: "Teal Woolen", alt: "Teal woolen short kurti with multicolour placket embroidery and an embroidered hem" },
  { pic: "red-floral-kurti-front", name: "Red Floral", alt: "Red kurti with multicolour floral embroidery on the notch neck and cuffs, worn with white pants" },
  { pic: "royal-blue-tonal-kurti-front", name: "Royal Blue Tonal", alt: "Smiling woman in a royal blue kurti with light blue tonal embroidery, worn with white pants" },
  { pic: "red-yoke-kurti-front", name: "Red Yoke", alt: "Smiling woman in a red kurti with a white embroidered V-yoke and white pants" },
  { pic: "ivory-rose-kurti-front", name: "Ivory Rose", alt: "Ivory kurti with pink floral embroidery on the V-neck and bell sleeves, Saubhya Nepal" },
  { pic: "navy-bloom-kurti-front", name: "Navy Bloom", alt: "Navy kurti with blue floral embroidery on the notch neck and bell sleeves" },
  { pic: "plum-star-kurti-front", name: "Plum Star", alt: "Plum kurti with white star embroidery on the yoke, worn with white pants" },
  { pic: "ivory-notch-kurti-front", name: "Ivory Notch", alt: "Ivory kurti with pastel peach floral embroidery on the notch neck" },
  { pic: "sand-vine-kurti-front", name: "Sand Vine", alt: "Sand beige chikankari kurti set with sage vine borders" },
  { pic: "peach-chikan-kurti-front", name: "Peach Chikan", alt: "Peach chikankari kurti set with a lace hem and dupatta" },
];
