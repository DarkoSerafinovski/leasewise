/** Kupci: fizička lica i firme. Samo oni imaju simulacije i profil. */
const CLIENT_ROLES = new Set<string>(["individual", "business"]);

export const isClientRole = (role: string | null | undefined) =>
  !!role && CLIENT_ROLES.has(role);

/** Strane salona; ponude i upite ima samo kuća (`partner`). */
const SALON_PAGES = [
  "/partner/strana",
  "/partner/statistika",
  "/partner/nalog",
];

export const canOpenPartnerPage = (
  role: string | null | undefined,
  pathname: string,
) => role === "partner" || (role === "salon" && SALON_PAGES.includes(pathname));

/** Početna strana naloga posle prijave. */
export function getHomePath(role: string | null | undefined): string {
  if (role === "admin") return "/admin";
  if (role === "partner") return "/partner";
  if (role === "salon") return SALON_PAGES[0];
  return "/dashboard";
}
