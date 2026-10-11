import type { MetadataRoute } from "next";
import { SITE, kurtis } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE}/`, lastModified, images: kurtis.map(k => `${SITE}/${k.img}`) },
    ...kurtis.map(k => ({ url: `${SITE}/kurti/${k.slug}`, lastModified, images: [`${SITE}/${k.img}`] })),
  ];
}
