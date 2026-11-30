import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://mora-dining.netlify.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "how-we-work/", "about/", "supper/", "contact/"].map((path) => ({
    url: `${siteUrl}/${path}`,
  }));
}
