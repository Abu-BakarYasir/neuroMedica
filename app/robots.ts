import type { MetadataRoute } from "next";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/protected", "/chat", "/api", "/auth"] },
    sitemap: `https://${host}/sitemap.xml`,
  };
}
