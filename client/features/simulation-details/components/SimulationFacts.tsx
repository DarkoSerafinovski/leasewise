import Link from "next/link";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import type { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";
import { formatDate, formatMonths, formatPercent } from "@/lib/format";

/** Šta je simulirano, sa vezama ka vozilu, ponudi i portfoliju. */
export function SimulationFacts({
  simulation,
}: {
  simulation: SimulationItemResponse;
}) {
  const { asset, product, portfolio } = simulation;
  const facts: Array<[label: string, value: string, href?: string]> = [
    ["Vozilo", asset.name, `/assets/${asset.id}`],
    [
      "Finansiranje",
      PRODUCT_TYPES[product.product_type] ?? product.product_type,
      `/assets/${asset.id}/financing/${product.id}`,
    ],
    ["Portfolio", portfolio.name, "/dashboard/portfolios"],
    ["Učešće", formatPercent(simulation.down_payment_pct)],
    ["Rok otplate", formatMonths(simulation.loanTermMonths)],
    ["Sačuvano", formatDate(simulation.createdAt)],
  ];

  return (
    <section className="border-t-2 border-foreground pt-6">
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight">
        Šta ste simulirali
      </h2>
      <dl className="mt-5 grid gap-x-12 sm:grid-cols-2">
        {facts.map(([label, value, href]) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4 border-b border-border py-3"
          >
            <dt className="text-subtle">{label}</dt>
            <dd className="text-right text-lg font-bold">
              {href ? (
                <Link href={href} className="underline underline-offset-4">
                  {value}
                </Link>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
