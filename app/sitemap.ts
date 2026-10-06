import type { MetadataRoute } from "next";
import { SITE, kurtis } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/`, lastModified: new Date(), images: kurtis.map(k => `${SITE}/${k.img}`) }];
}
