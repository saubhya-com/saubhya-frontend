import { FAQ, HOW_TO, PHONE, SAME_AS, SITE, WA, kurtis } from "@/data/site";

export const dynamic = "force-static";

export function GET() {
  const kurtiLines = kurtis.map(k => `- [${k.title}](${SITE}/kurti/${k.slug}): ${k.desc}`).join("\n");
  const orderLines = HOW_TO.map(([name, text], i) => `${i + 1}. **${name}.** ${text}`).join("\n");
  const faqLines = FAQ.map(([q, a]) => `### ${q}\n${a}`).join("\n\n");
  const body = `# Saubhya

> Saubhya is a Nepali kurti brand that sells handpicked embroidered cotton viscose short kurtis and kurti sets
> (kurti + plazo, kurti + pants, Pakistani 3-piece, mul cotton 3-piece) for daily and office wear, with delivery
> all over Nepal. Orders are taken on WhatsApp (${PHONE}), Instagram and TikTok (@saubhya.np).

- [Website](${SITE}/): collection, how to order, FAQ
- [WhatsApp](https://wa.me/${WA}): order, price, size and real video
- [Instagram](${SAME_AS[0]})
- [TikTok](${SAME_AS[1]})

## How to order

${orderLines}

Order form (opens WhatsApp with the message filled in): ${SITE}/#contact

## Kurtis

${kurtiLines}

## FAQ

${faqLines}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
