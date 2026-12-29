import type { EmploymentStatus } from "./types/profile";

export const EMPLOYMENT_LABELS: Record<EmploymentStatus, string> = {
  employed: "Zaposlen/a",
  self_employed: "Preduzetnik/ca",
  unemployed: "Bez zaposlenja",
};

export const contractLabel = (isPermanent: boolean | null) =>
  isPermanent ? "Na neodređeno vreme" : "Na određeno vreme";

export const vatLabel = (isVatPayer: boolean) => (isVatPayer ? "Da" : "Ne");
