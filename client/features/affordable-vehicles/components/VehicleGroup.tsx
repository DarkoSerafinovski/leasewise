import Link from "next/link";
import { VehicleScene } from "@/features/assets-catalog/components/VehicleScene";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatPercent } from "@/lib/format";
import type { AffordableVehicle } from "../types/affordable-vehicle";
import styles from "../page/affordable.module.css";

/** Izabrana ponuda sa već popunjenim učešćem i rokom, ili samo vozilo. */
export function getVehicleHref(
  { id, plan }: AffordableVehicle,
  tenureMonths: number,
): string {
  if (!plan) return `/assets/${id}`;
  const terms = toTermsQuery({
    downPaymentPct: plan.downPaymentPct,
    tenureMonths,
  });
  return `/assets/${id}/financing/${plan.productId}?${terms}`;
}

function getFacts({
  plan,
  holdingMonthly,
  hasKasko,
  total_price,
}: AffordableVehicle): Array<[label: string, value: string]> {
  const holding: [string, string] = [
    hasKasko ? "Servisi i osiguranje" : "Servisi i osiguranje, bez kaska",
    formatEuros(holdingMonthly),
  ];
  if (!plan) return [["Plaćate odmah", formatEuros(total_price)], holding];
  return [
    [
      "Rata",
      plan.contribution === 0
        ? `${formatEuros(plan.monthlyPayment)}, plaća uloženi novac`
        : `${formatEuros(plan.monthlyPayment)}, od toga vi ${formatEuros(plan.contribution)}`,
    ],
    holding,
    [
      `Odmah, uz učešće ${formatPercent(plan.downPaymentPct)}`,
      formatEuros(plan.upfront),
    ],
    ["Ulažete", formatEuros(plan.invested)],
  ];
}

export function VehicleGroup({
  title,
  description,
  vehicles,
  months,
}: {
  title: string;
  description: string;
  vehicles: AffordableVehicle[];
  months: number;
}) {
  return (
    <section className={styles.group}>
      <h2>
        {title} <span>{vehicles.length}</span>
      </h2>
      <p className={styles.groupText}>{description}</p>
      <ul className={styles.cards}>
        {vehicles.map((item) => {
          const { id, vehicle, plan, total_price, monthlyFromPocket } = item;
          return (
            <li key={id}>
              <Link
                href={getVehicleHref(item, months)}
                prefetch={false}
                className={styles.card}
              >
                <VehicleScene vehicle={vehicle} />
                <div className={styles.cardText}>
                  <h3>
                    {vehicle.make} {vehicle.model}
                  </h3>
                  <p className={styles.soft}>{formatEuros(total_price)}</p>
                  <p className={styles.pocket}>
                    <strong>{formatEuros(monthlyFromPocket ?? 0)}</strong>{" "}
                    mesečno iz džepa
                  </p>
                  <dl className={styles.facts}>
                    {getFacts(item).map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={styles.offer}>
                    {plan
                      ? `${PRODUCT_TYPES[plan.productType] ?? plan.productType}${plan.providerName ? `, ${plan.providerName}` : ""}, ${formatPercent(plan.annualRatePct)}${plan.vehicleReturned ? ". Auto vraćate." : ""}`
                      : "Plaćanje u celosti"}
                  </p>
                  {plan && item.canPayCash && (
                    <p>Možete i da ga platite odmah.</p>
                  )}
                  <span className={styles.action}>
                    {plan ? "Pogledajte ponudu" : "Pogledajte vozilo"}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
