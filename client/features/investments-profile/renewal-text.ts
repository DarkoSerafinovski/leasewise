import type { InvestmentProfile } from "./types/investment-profile";

export const RENEWAL_TEXT: Record<
  NonNullable<InvestmentProfile["renewalReason"]>,
  string
> = {
  expired:
    "Odgovorili ste pre više od godinu dana. Okolnosti se menjaju, pa odgovorite ponovo.",
  new_question:
    "Dodali smo pitanje o tome da li ratu možete da plaćate i sami. Odgovorite ponovo.",
};
