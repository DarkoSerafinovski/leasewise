import { getContractRatePct } from "@/features/financial-products/contract-rate";
import type { EligibleProduct } from "./types/product";

/** Razlika od najmanje 5% zauzima ceo put, da par evra ne deluje kao mnogo. */
const FULL_ROAD_SHARE = 0.05;

export interface RankedOffer {
  product: EligibleProduct;
  /** Od 0 (najskuplja) do 1 (najpovoljnija ponuda). */
  position: number;
  isBest: boolean;
  /** Koliko je rata viša od najniže; `null` bez unetog prihoda. */
  extraPerMonth: number | null;
}

/** Rata za ovo vozilo; bez unetog prihoda poredi se današnja kamata. */
const getCost = ({ suitability, conditions }: EligibleProduct) =>
  suitability?.estimatedMonthlyPayment ??
  (conditions ? getContractRatePct(conditions) : Infinity);

/** Ređa ponude od najpovoljnije i svakoj određuje mesto na putu. */
export function rankOffers(products: EligibleProduct[]): RankedOffer[] {
  const costs = products.map(getCost).filter(Number.isFinite);
  const lowest = Math.min(...costs);
  const spread = Math.max(...costs) - lowest;
  const road = Math.max(spread, lowest * FULL_ROAD_SHARE);

  return [...products]
    .sort((a, b) => getCost(a) - getCost(b))
    .map((product) => {
      const cost = getCost(product);
      return {
        product,
        position:
          Number.isFinite(cost) && road > 0 ? 1 - (cost - lowest) / road : 0,
        isBest: spread > 0 && cost === lowest,
        extraPerMonth: product.suitability ? Math.round(cost - lowest) : null,
      };
    });
}
