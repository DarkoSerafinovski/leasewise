/**
 * Poreska ušteda pravnog lica, uporedo za finansiranje i kupovinu za keš.
 *
 * Porez umanjuje i trošak kupca za keš (amortizacija vozila), pa je efekat
 * finansiranja samo razlika između te dve uštede (`savingsVsCash`).
 *
 * Pretpostavke modela (pojednostavljeno, Srbija):
 * - Firma ima dobit iz koje može da odbije rashod (porez na dobit 15%).
 * - Pad vrednosti vozila je rashod u svakom slučaju, bez obzira na način plaćanja.
 * - Kredit i finansijski lizing: otplata glavnice nije rashod. Dodatni rashod su
 *   samo kamata i trošak obrade, u delu `expense_recognition_pct`.
 * - Operativni lizing: rashod je cela zakupnina, u delu `expense_recognition_pct`.
 * - PDV (20/120 bruto iznosa) odbija samo obveznik, u delu `vat_deductible_pct`.
 *   Na kamatu kredita i finansijskog lizinga nema PDV-a, a u zakupnini ga ima.
 *   Vozilo se na kraju vrednuje po procenjenoj ceni, pa se neto odbija PDV
 *   sadržan u padu vrednosti.
 * - Vremenska vrednost poreske uštede se ne računa.
 */

export const VAT_RATE = 0.2;
export const CORPORATE_INCOME_TAX_RATE = 0.15;

export interface TaxShieldRuleInput {
  vat_deductible_pct: number | string;
  expense_recognition_pct: number | string;
}

export interface TaxShieldInput {
  /** Operativni lizing: plaća se zakup, a vozilo se vraća. */
  isRental: boolean;
  assetPrice: number;
  /** Procenjena vrednost vozila na kraju; `null` kada nije poznata. */
  residualValue: number | null;
  totalInterest: number;
  processingFee: number;
  annualRatePct: number;
  rules: TaxShieldRuleInput;
  isVatPayer: boolean;
}

export interface TaxSavings {
  vat: number;
  incomeTax: number;
  total: number;
}

export interface TaxShieldSummary {
  vatDeductiblePct: number;
  expenseRecognitionPct: number;
  corporateTaxRatePct: number;
  /** `false`: vrednost na kraju nije poznata, pa uštede sadrže samo trošak finansiranja. */
  vehicleValueIncluded: boolean;
  cash: TaxSavings;
  financed: TaxSavings;
  /** Koliko finansiranje štedi više poreza od keša; negativno kada štedi manje. */
  savingsVsCash: number;
  /** Kamata i trošak obrade. */
  financingCost: number;
  financingCostAfterTax: number;
  annualRatePct: number;
  /** Ugovorna kamata umanjena za poreski efekat finansiranja. */
  afterTaxRatePct: number;
}

function toShare(value: number | string): number {
  const pct = Number(value);
  if (!Number.isFinite(pct)) return 0;
  return Math.min(Math.max(pct, 0), 100) / 100;
}

const toSavings = (vat: number, expense: number): TaxSavings => {
  const incomeTax = expense * CORPORATE_INCOME_TAX_RATE;
  return { vat, incomeTax, total: vat + incomeTax };
};

/** Poreska ušteda za ceo rok. Nezaokruženi iznosi. */
export function calculateTaxShield(input: TaxShieldInput): TaxShieldSummary {
  const recognized = toShare(input.rules.expense_recognition_pct);
  const deductible = input.isVatPayer
    ? toShare(input.rules.vat_deductible_pct)
    : 0;
  const deductibleVat = (gross: number) =>
    (gross * VAT_RATE * deductible) / (1 + VAT_RATE);

  const vehicleLoss =
    input.residualValue === null
      ? 0
      : Math.max(input.assetPrice - input.residualValue, 0);
  const financingCost = Math.max(input.totalInterest + input.processingFee, 0);

  const vehicleVat = deductibleVat(vehicleLoss);
  const cash = toSavings(vehicleVat, vehicleLoss - vehicleVat);

  let financed: TaxSavings;
  if (input.isRental) {
    // Zakupnina pokriva pad vrednosti i kamatu; učešće je njen unapred plaćen deo.
    const rent = vehicleLoss + financingCost;
    const rentVat = deductibleVat(rent);
    financed = toSavings(rentVat, (rent - rentVat) * recognized);
  } else {
    financed = toSavings(
      vehicleVat,
      vehicleLoss - vehicleVat + financingCost * recognized,
    );
  }

  const savingsVsCash = financed.total - cash.total;
  const financingCostAfterTax = financingCost - savingsVsCash;

  return {
    vatDeductiblePct: toShare(input.rules.vat_deductible_pct) * 100,
    expenseRecognitionPct: recognized * 100,
    corporateTaxRatePct: CORPORATE_INCOME_TAX_RATE * 100,
    vehicleValueIncluded: input.residualValue !== null,
    cash,
    financed,
    savingsVsCash,
    financingCost,
    financingCostAfterTax,
    annualRatePct: input.annualRatePct,
    afterTaxRatePct:
      financingCost > 0
        ? (input.annualRatePct * financingCostAfterTax) / financingCost
        : input.annualRatePct,
  };
}
