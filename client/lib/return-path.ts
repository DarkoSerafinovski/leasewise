/**
 * Stranica sa koje je `proxy.ts` poslao na prijavu. Dozvoljena je samo putanja
 * na ovom sajtu, da link za prijavu ne može da odvede na tuđu adresu.
 */
export function getReturnPath(): string | null {
  const target = new URLSearchParams(window.location.search).get("callbackUrl");
  if (!target?.startsWith("/")) return null;
  const url = new URL(target, window.location.origin);
  return url.origin === window.location.origin
    ? url.pathname + url.search
    : null;
}
