import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/carrito", "/checkout"],
    },
    sitemap: "https://cafeteando.com/sitemap.xml",
  };
}
