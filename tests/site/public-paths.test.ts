import { describe, expect, it } from "vitest";
import { isPublicPath, needsSignIn } from "@/lib/supabase/public-paths";
import { TOOLS, toolHref } from "@/lib/site/tools";

describe("isPublicPath", () => {
  it("opens every marketing page to signed-out visitors", () => {
    const pages = ["/", "/evidence", "/model-results", "/safety", "/privacy", "/terms", ...TOOLS.map((t) => toolHref(t.slug))];
    for (const page of pages) expect(isPublicPath(page), page).toBe(true);
  });

  it("opens sign-in pages, robots and the sitemap", () => {
    for (const page of ["/auth/login", "/auth/callback", "/robots.txt", "/sitemap.xml", "/api/keepalive"]) {
      expect(isPublicPath(page), page).toBe(true);
    }
  });

  it("keeps the workspace and its APIs behind sign-in", () => {
    for (const page of ["/protected", "/protected/doctors", "/chat", "/api/chat", "/api/cxr/analyze", "/api/prescription/scan"]) {
      expect(isPublicPath(page), page).toBe(false);
      expect(needsSignIn(page), page).toBe(true);
    }
  });

  it("does not open look-alike paths", () => {
    for (const page of ["/platformx", "/authority", "/evidence/private", "/privacy2"]) {
      expect(isPublicPath(page), page).toBe(false);
    }
  });
});
