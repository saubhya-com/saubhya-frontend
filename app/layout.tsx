import type { Metadata, Viewport } from "next";
import { SITE } from "@/data/site";
import Analytics from "@/components/Analytics";
import "./globals.css";

const OG_TITLE = "Saubhya | Handpicked Kurtis in Nepal";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Kurti in Nepal: Handpicked Cotton Kurtis & Sets | Saubhya",
  // <=60 / <=155 chars so Google doesn't truncate (2026-10-06 meta-tag scan)
  description:
    "Handpicked embroidered cotton viscose kurtis and kurti sets for daily and office wear." +
    " Size by bust, delivery all over Nepal. Order on WhatsApp.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  authors: [{ name: "Saubhya" }],
  other: { "geo.region": "NP" },
  openGraph: {
    type: "website", siteName: "Saubhya", locale: "en_NP", url: "/", title: OG_TITLE,
    description: "Handpicked cotton viscose kurtis for every day. Size by bust, real video on request, delivery all over Nepal.",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Saubhya: handpicked kurtis for every day. Order on WhatsApp." }],
  },
  twitter: {
    card: "summary_large_image", title: OG_TITLE, images: ["/images/og.jpg"],
    description: "Handpicked cotton viscose kurtis for every day. Delivery all over Nepal.",
  },
  icons: { icon: [{ url: "/favicon-32.png", sizes: "32x32", type: "image/png" }], apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#F7E4E8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NP" suppressHydrationWarning>
      <head>
      <meta name="google-site-verification" content="VmoCfQlhnUw3XJljhqo3SToVE3YuxPLSoPlYLwCv7pQ" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/bodoni-moda-500-latin.woff2" crossOrigin="" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/mukta-400-latin.woff2" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      </head>
      <body>{children}<Analytics /></body>
    </html>
  );
}
