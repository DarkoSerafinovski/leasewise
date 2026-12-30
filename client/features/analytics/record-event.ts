import { api } from "@/lib/api";

/**
 * Šta je već izbrojano od učitavanja strane. Namerno samo u memoriji: u
 * pregledač se ništa ne upisuje, pa kupac ne može ni da se prepozna kasnije.
 */
const recorded = new Set<string>();

function record(url: string, body?: object) {
  const key = url + JSON.stringify(body ?? null);
  if (recorded.has(key)) return;
  recorded.add(key);
  // Brojanje ne sme da smeta kupcu, pa se greška ne prikazuje.
  api.post(url, body).catch(() => undefined);
}

export const recordPageEvent = (
  slug: string,
  event: "view" | "calculation" | "contact",
) => record(`/pages/${encodeURIComponent(slug)}/events`, { event });

export const recordOfferView = (productId: string) =>
  record(`/financial-products/${productId}/view`);
