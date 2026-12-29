import Link from "next/link";
import { Car, type CarBody } from "@/components/public/Car";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { RangeField } from "@/features/landing/components/RangeField";
import { TERM_LIMITS } from "@/features/eligible-products/financing-terms";
import type {
  OfferTerms,
  ProductSuitability,
} from "@/features/eligible-products/types/product";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { getContractRatePct } from "@/features/financial-products/contract-rate";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import {
  ProductType,
  type FinancialProductDetails,
} from "../types/product-details-types";
import styles from "./product.module.css";

/** Šta vrsta finansiranja znači za vlasništvo nad vozilom. */
const OWNERSHIP: Record<ProductType, string> = {
  [ProductType.CASH_LOAN]: "Vozilo je vaše od prvog dana.",
  [ProductType.FINANCIAL_LEASE]: "Vozilo postaje vaše kada otplatite sve rate.",
  [ProductType.OPERATING_LEASE]:
    "Plaćate korišćenje, a vozilo na kraju vraćate.",
  [ProductType.MORTGAGE]: "",
};

const formatPayment = (value: number) => formatMoney(Math.round(value));

interface ProductHeroProps {
  product: FinancialProductDetails;
  /** Vozilo za koje se gleda ponuda; admin otvara proizvod i bez njega. */
  vehicle?: { name: string; body?: CarBody };
  suitability?: ProductSuitability | null;
  isUpdating: boolean;
  terms: OfferTerms;
  minDownPaymentPct: number;
  simulationHref?: string;
  onTermsChange: (terms: OfferTerms) => void;
}

/** Ponuda u jednom pogledu: ko, kolika rata, i dugme za simulaciju. */
export function ProductHero({
  product,
  vehicle,
  suitability,
  isUpdating,
  terms,
  minDownPaymentPct,
  simulationHref,
  onTermsChange,
}: ProductHeroProps) {
  const { conditions } = product;

  return (
    <section className={styles.hero}>
      <div className={styles.info}>
        <p className="text-xl font-semibold">
          {PRODUCT_TYPES[product.product_type] ?? product.product_type}
        </p>
        <h1 className={styles.name}>{product.provider?.name}</h1>
        <p className="mt-3 text-lg">{OWNERSHIP[product.product_type]}</p>

        <p className={styles.figure} data-updating={isUpdating}>
          {suitability ? (
            <AnimatedNumber
              value={suitability.estimatedMonthlyPayment}
              format={formatPayment}
            />
          ) : (
            formatPercent(getContractRatePct(conditions))
          )}
        </p>
        <p className="mt-2 text-lg font-semibold">
          {suitability
            ? `mesečno${vehicle ? ` za ${vehicle.name}` : ""}`
            : `kamata godišnje${conditions.is_variable ? ", promenljiva" : ""}`}
        </p>
      </div>

      <div className={styles.side}>
        {suitability && (
          <div className={styles.sliders}>
            <RangeField
              label="Učešće"
              value={terms.downPaymentPct}
              display={formatPercent(terms.downPaymentPct)}
              min={minDownPaymentPct}
              max={TERM_LIMITS.downPaymentPct.max}
              step={1}
              onChange={(downPaymentPct) =>
                onTermsChange({ ...terms, downPaymentPct })
              }
            />
            <RangeField
              label="Rok otplate"
              value={terms.tenureMonths}
              display={formatMonths(terms.tenureMonths)}
              min={TERM_LIMITS.tenureMonths.min}
              max={conditions.max_tenure_months}
              step={1}
              onChange={(tenureMonths) =>
                onTermsChange({ ...terms, tenureMonths })
              }
            />
          </div>
        )}
        {simulationHref && (
          <Link href={simulationHref} className={styles.action}>
            Pokrenite simulaciju
          </Link>
        )}
        <div className={styles.road}>
          <Car body={vehicle?.body} viewBox="0 -60 1000 400" />
        </div>
      </div>
    </section>
  );
}
