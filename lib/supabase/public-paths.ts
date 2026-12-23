/** Paths a signed-out visitor may open. Everything else is closed to them. */
const PUBLIC_PAGES = new Set([
  "/",
  "/evidence",
  "/model-results",
  "/safety",
  "/privacy",
  "/terms",
  "/robots.txt",
  "/sitemap.xml",
  "/api/keepalive",
]);

const PUBLIC_SECTIONS = ["/platform", "/auth", "/login"];

export function isPublicPath(pathname: string): boolean {
  return (
    PUBLIC_PAGES.has(pathname) ||
    PUBLIC_SECTIONS.some((section) => pathname === section || pathname.startsWith(`${section}/`))
  );
}

const WORKSPACE_SECTIONS = ["/protected", "/chat", "/api"];

/** Closed paths that ask a signed-out visitor to log in. Any other closed path is "not found". */
export function needsSignIn(pathname: string): boolean {
  return WORKSPACE_SECTIONS.some((section) => pathname === section || pathname.startsWith(`${section}/`));
}
