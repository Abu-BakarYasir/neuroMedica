/**
 * Where to send someone after signing in. Only paths on this site are allowed,
 * so a crafted link cannot bounce them to another one after a real sign-in.
 */
export function safeNextPath(next: string | null, fallback: string): string {
  if (!next || !next.startsWith("/")) return fallback;
  const base = "http://site.invalid";
  try {
    const url = new URL(next, base);
    return url.origin === base ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
