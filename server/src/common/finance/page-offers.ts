import { AssetType } from 'src/common/entities/asset.entity';
import type { ProductType } from 'src/common/entities/financial-product.entity';
import type { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import {
  calculateProductInstallment,
  isRental,
  isRentalFeasible,
} from './product-installment';
import {
  estimateVehicleResidualValue,
  REFERENCE_ANNUAL_KM,
} from './vehicle-cost';

/**
 * Rate svih ponuda na strani partnera, za vozilo koje kupac sam opiše.
 * Vozilo nije iz kataloga, pa se vrednost na kraju zakupa procenjuje isto kao
 * u javnom kalkulatoru.
 */
export interface PageOfferTerms {
  price: number;
  vehicleAgeYears: number;
  downPaymentPct: number;
  months: number;
}

export interface PageOffer {
  id: string;
  providerName: string;
  productType: ProductType;
  /** Nominalna kamata, uz indeks kod promenljive. */
  annualRatePct: number;
  effectiveRatePct: number;
  isVariable: boolean;
  processingFeePct: number;
  minDownPaymentPct: number;
  maxTenureMonths: number;
  rules: ProductEligibility[];
}

type OfferView = Pick<
  PageOffer,
  | 'id'
  | 'providerName'
  | 'productType'
  | 'annualRatePct'
  | 'effectiveRatePct'
  | 'isVariable'
>;

export type AvailablePageOffer = OfferView & {
  /** Zakup: vozilo se na kraju vraća, pa rata nije uporediva sa otplatom. */
  isRental: boolean;
  monthlyPayment: number;
  downPayment: number;
  processingFee: number;
  totalInterest: number;
  /** Učešće, obrada i sve rate. */
  totalPaid: number;
};

export type UnavailablePageOffer = OfferView & { reason: string };

const round = (value: number) => Math.round(value * 100) / 100;
const euros = (value: number) => `${value.toLocaleString('sr-RS')} €`;
const percent = (value: number) => `${value.toLocaleString('sr-RS')}%`;

/** Zašto ponuda ne važi za ove uslove; `null` kada važi. */
function findObstacle(
  offer: PageOffer,
  rules: ProductEligibility[],
  terms: PageOfferTerms,
): string | null {
  const { price, vehicleAgeYears: age } = terms;
  const isAllowed = rules.some(
    (rule) =>
      Number(rule.min_asset_value ?? 0) <= price &&
      Number(rule.max_asset_value ?? Infinity) >= price &&
      Number(rule.max_asset_age ?? Infinity) >= age,
  );
  if (!isAllowed) {
    const [rule] = rules;
    if (Number(rule.min_asset_value ?? 0) > price) {
      return `Za vozila od ${euros(Number(rule.min_asset_value))}.`;
    }
    if (Number(rule.max_asset_value ?? Infinity) < price) {
      return `Za vozila do ${euros(Number(rule.max_asset_value))}.`;
    }
    return Number(rule.max_asset_age) === 0
      ? 'Samo za nova vozila.'
      : `Za vozila stara najviše ${Number(rule.max_asset_age)} god.`;
  }
  if (terms.downPaymentPct < offer.minDownPaymentPct) {
    return `Potrebno je učešće od najmanje ${percent(offer.minDownPaymentPct)}.`;
  }
  if (terms.months > offer.maxTenureMonths) {
    return `Najduži rok je ${offer.maxTenureMonths} meseci.`;
  }
  return null;
}

export function calculatePageOffers(
  offers: PageOffer[],
  terms: PageOfferTerms,
): { available: AvailablePageOffer[]; unavailable: UnavailablePageOffer[] } {
  const { price, months } = terms;
  const downPayment = (price * terms.downPaymentPct) / 100;
  const principal = price - downPayment;
  const residualValue = estimateVehicleResidualValue({
    ...terms,
    annualKm: REFERENCE_ANNUAL_KM,
  });
  const available: AvailablePageOffer[] = [];
  const unavailable: UnavailablePageOffer[] = [];

  for (const offer of offers) {
    const rules = offer.rules.filter(
      (rule) => rule.asset_type === AssetType.VEHICLE && rule.is_allowed,
    );
    if (rules.length === 0) continue;

    const { id, providerName, productType, annualRatePct } = offer;
    const view: OfferView = {
      id,
      providerName,
      productType,
      annualRatePct,
      effectiveRatePct: offer.effectiveRatePct,
      isVariable: offer.isVariable,
    };
    const input = { principal, annualRatePct, months, residualValue };
    const rental = isRental(productType);
    const reason =
      findObstacle(offer, rules, terms) ??
      (rental && !isRentalFeasible(input)
        ? 'Učešće je veće od cene celog zakupa.'
        : null);
    if (reason) {
      unavailable.push({ ...view, reason });
      continue;
    }

    const { monthlyPayment, totalInterest } = calculateProductInstallment({
      ...input,
      productType,
    });
    const processingFee = (principal * offer.processingFeePct) / 100;
    available.push({
      ...view,
      isRental: rental,
      monthlyPayment: round(monthlyPayment),
      downPayment: round(downPayment),
      processingFee: round(processingFee),
      totalInterest: round(totalInterest),
      totalPaid: round(downPayment + processingFee + monthlyPayment * months),
    });
  }

  available.sort(
    (a, b) =>
      Number(a.isRental) - Number(b.isRental) ||
      a.monthlyPayment - b.monthlyPayment,
  );
  return { available, unavailable };
}
