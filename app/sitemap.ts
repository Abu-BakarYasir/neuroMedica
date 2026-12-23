import type { MetadataRoute } from "next";
import { TOOLS, toolHref } from "@/lib/site/tools";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...TOOLS.map((tool) => toolHref(tool.slug)), "/evidence", "/model-results", "/safety", "/privacy", "/terms"];
  return paths.map((path) => ({ url: `https://${host}${path}` }));
}
