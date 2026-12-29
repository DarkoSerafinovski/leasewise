import Link from "next/link";
import { Car, type CarBody } from "@/components/public/Car";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { getContractRatePct } from "@/features/financial-products/contract-rate";
import {
  formatMoney,
  formatMonths,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { RankedOffer } from "../rank-offers";
import type { DebtFixes, OfferTerms } from "../types/product";
import styles from "./offers.module.css";

interface OfferCardProps {
  offer: RankedOffer;
  terms: OfferTerms;
  carBody?: CarBody;
  href: string;
}

const formatPayment = (value: number) => formatMoney(Math.round(value));

/** Najkraći put do granice; ostali predlozi su na strani ponude. */
function describeFixes(fixes: DebtFixes | null): string {
  const terms = [
    fixes?.downPayment &&
      `učešće ${formatPercent(fixes.downPayment.downPaymentPct)}`,
    fixes?.term && `rok ${formatMonths(fixes.term.months)}`,
  ].filter(Boolean);
  return terms.length > 0 ? ` U granicu staje uz ${terms.join(" ili ")}.` : "";
}

export function OfferCard({ offer, terms, carBody, href }: OfferCardProps) {
  const { product, position, isBest, extraPerMonth } = offer;
  const { conditions, suitability } = product;

  const ratePct = conditions ? getContractRatePct(conditions) : null;

  const details = [
    // Bez rate je kamata već glavni broj na kartici.
    ...(suitability ? [["Kamata", formatPercent(ratePct)]] : []),
    ["EKS", formatPercent(conditions?.effective_interest_rate)],
    ["Učešće od", formatPercent(conditions?.min_down_payment_pct)],
    ["Rok do", formatMonths(conditions?.max_tenure_months)],
  ];
  const hasOwnTerms =
    suitability &&
    (suitability.assumedDownPaymentPct !== terms.downPaymentPct ||
      suitability.assumedTenureMonths !== terms.tenureMonths);

  return (
    <Link href={href} className={styles.offer} data-best={isBest}>
      <div className={styles.head}>
        <div>
          <h3 className="text-2xl leading-tight font-extrabold text-balance">
            {product.provider?.name || "Nepoznat provajder"}
          </h3>
          <p className={styles.soft}>
            {PRODUCT_TYPES[product.product_type] ?? product.product_type}
          </p>
        </div>
        <div className="sm:text-right">
          <p className={styles.cost}>
            {suitability ? (
              <AnimatedNumber
                value={suitability.estimatedMonthlyPayment}
                format={formatPayment}
              />
            ) : (
              formatPercent(ratePct)
            )}
          </p>
          <p className={styles.soft}>
            {suitability ? "mesečno" : "kamata"}
            {isBest && (suitability ? ", najniža rata" : ", najniža")}
            {!!extraPerMonth && `, ${formatMoney(extraPerMonth)} više`}
          </p>
        </div>
      </div>

      <div className={styles.lane}>
        <div
          className={styles.laneCar}
          style={{ "--position": position } as React.CSSProperties}
        >
          <Car body={carBody} wheelAngle={position * 1080} />
        </div>
      </div>

      <dl className={styles.details}>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className={styles.soft}>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {hasOwnTerms && (
        <p className={styles.notice}>
          Rata je za {formatPercent(suitability.assumedDownPaymentPct)} učešća i{" "}
          {formatMonths(suitability.assumedTenureMonths)}, jer ova ponuda ne
          dozvoljava izabrane uslove.
        </p>
      )}
      {suitability?.withinDtiLimit === false && (
        <p className={styles.notice}>
          {suitability.minDscr === null
            ? `Sa ovom ratom dugovi prelaze ${formatPercent(suitability.maxDtiAllowedPct)} vaših prihoda, što je granica ove ponude.`
            : `Zarada firme bi pokrila sve rate samo ${formatNumber(suitability.dscr)} puta, a potrebno je bar ${formatNumber(suitability.minDscr)}.`}
          {describeFixes(suitability.debtFixes)}
        </p>
      )}
      {suitability?.debtZone === "caution" && (
        <p className={`${styles.notice} ${styles.soft}`}>
          {suitability.minDscr === null
            ? `Blizu granice: na sve rate bi išlo ${formatPercent(suitability.projectedDtiPct)} prihoda.`
            : `Blizu granice: zarada firme bi pokrila sve rate ${formatNumber(suitability.dscr)} puta.`}
        </p>
      )}
    </Link>
  );
}
