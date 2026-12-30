import Link from "next/link";
import { formatMonths, formatPercent } from "@/lib/format";
import { getContractRatePct } from "../contract-rate";
import type { FinancialProductSummary } from "../types/financialProductsTypes";

export const PRODUCT_TYPES: Record<string, string> = {
  FINANCIAL_LEASE: "Finansijski lizing",
  OPERATING_LEASE: "Operativni lizing",
  CASH_LOAN: "Keš kredit",
  MORTGAGE: "Stambeni kredit",
};

interface ProductSummaryProps {
  providerName: string | undefined;
  productType: string;
  isActive: boolean;
  /** Kamata po kojoj se danas računa rata. */
  ratePct: number;
  isVariable: boolean;
  effectiveRatePct: number | string | undefined;
  minDownPaymentPct: number | string | undefined;
  maxMonths: number | undefined;
}

/** Sadržaj kartice; isti je i pri unosu novog proizvoda. */
export function ProductSummary({
  providerName,
  productType,
  isActive,
  ratePct,
  isVariable,
  effectiveRatePct,
  minDownPaymentPct,
  maxMonths,
}: ProductSummaryProps) {
  const details = [
    ["EKS", formatPercent(effectiveRatePct)],
    ["Učešće od", formatPercent(minDownPaymentPct)],
    ["Rok do", formatMonths(maxMonths)],
  ];
  return (
    <>
      <p className="flex justify-between gap-4">
        <span className="text-subtle">
          {PRODUCT_TYPES[productType] ?? productType}
        </span>
        <strong className={isActive ? "text-success" : "text-danger"}>
          {isActive ? "Aktivan" : "Neaktivan"}
        </strong>
      </p>
      <h2 className="mt-1 text-xl leading-snug font-extrabold tracking-tight text-balance">
        {providerName || "Nepoznat provajder"}
      </h2>
      <p className="mt-auto pt-6 text-5xl leading-none font-extrabold tracking-tight">
        {formatPercent(ratePct)}
      </p>
      <p className="mt-2 font-semibold">
        {isVariable ? "promenljiva kamata, danas" : "fiksna kamata"}
      </p>
      <dl className="mt-5 border-t border-border pt-3">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1">
            <dt className="text-subtle">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function FinancialProductCard({
  product,
  href,
}: {
  product: FinancialProductSummary;
  href: string;
}) {
  const { conditions } = product;
  return (
    <Link
      href={href}
      className="flex flex-col bg-muted p-6 transition-colors hover:bg-accent"
    >
      <ProductSummary
        providerName={product.provider?.name}
        productType={product.product_type}
        isActive={product.is_active}
        ratePct={getContractRatePct(conditions)}
        isVariable={!!conditions.is_variable}
        effectiveRatePct={conditions.effective_interest_rate}
        minDownPaymentPct={conditions.min_down_payment_pct}
        maxMonths={conditions.max_tenure_months}
      />
    </Link>
  );
}
