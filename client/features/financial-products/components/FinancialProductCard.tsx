import Link from "next/link";
import { formatMonths, formatPercent } from "@/lib/format";
import { FinancialProductSummary } from "../types/financialProductsTypes";

export const PRODUCT_TYPES: Record<string, string> = {
  FINANCIAL_LEASE: "Finansijski lizing",
  OPERATING_LEASE: "Operativni lizing",
  CASH_LOAN: "Keš kredit",
  MORTGAGE: "Stambeni kredit",
};

const ASSET_TYPES: Record<string, string> = {
  vehicle: "Vozilo",
  property: "Nekretnina",
};

interface FinancialProductCardProps {
  product: FinancialProductSummary;
  href: string;
  /** Status i dozvoljena imovina, potrebni samo administratoru. */
  showAdminInfo?: boolean;
}

export function FinancialProductCard({
  product,
  href,
  showAdminInfo = false,
}: FinancialProductCardProps) {
  const { conditions } = product;
  const details = [
    ["EKS", formatPercent(conditions?.effective_interest_rate)],
    ["Učešće od", formatPercent(conditions?.min_down_payment_pct)],
    ["Rok do", formatMonths(conditions?.max_tenure_months)],
  ];
  const allowedAssets = product.eligibility_rules
    ?.filter((rule) => rule.is_allowed)
    .map((rule) => ASSET_TYPES[rule.asset_type] ?? rule.asset_type)
    .join(", ");

  return (
    <Link
      href={href}
      className="flex flex-col border-2 border-border bg-card p-5 transition-colors hover:border-primary"
    >
      <h2 className="text-lg leading-snug font-bold text-balance">
        {product.provider?.name || "Nepoznat provajder"}
      </h2>
      <p className="text-sm text-subtle">
        {PRODUCT_TYPES[product.product_type] ?? product.product_type}
      </p>
      {showAdminInfo && (
        <p className="mt-2 text-sm">
          <strong
            className={product.is_active ? "text-success" : "text-danger"}
          >
            {product.is_active ? "Aktivan" : "Neaktivan"}
          </strong>
          {allowedAssets && `, za: ${allowedAssets}`}
        </p>
      )}

      <p className="mt-auto pt-6 text-4xl leading-none font-extrabold tracking-tight">
        {formatPercent(conditions?.nominal_interest_rate)}
      </p>
      <p className="mt-1.5 text-sm font-semibold">nominalna kamata</p>

      <dl className="mt-5 border-t border-border pt-3">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1">
            <dt className="text-subtle">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
