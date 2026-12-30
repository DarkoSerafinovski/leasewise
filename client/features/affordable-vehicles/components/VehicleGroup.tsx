import Link from "next/link";
import { VehicleScene } from "@/features/assets-catalog/components/VehicleScene";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatPercent } from "@/lib/format";
import type { AffordableVehicle } from "../types/affordable-vehicle";
import { MonthlyCost } from "./MonthlyCost";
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

/** Na šta odlazi ušteđevina. */
function getSavingsUse({
  plan,
  total_price,
}: AffordableVehicle): Array<[label: string, value: string]> {
  if (!plan) return [["Plaćate odmah, ceo auto", formatEuros(total_price)]];
  return [
    [
      plan.downPaymentPct > 0
        ? `Plaćate odmah, učešće ${formatPercent(plan.downPaymentPct)} i obradu`
        : "Plaćate odmah, samo obradu",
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
          const { id, vehicle, plan, total_price } = item;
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
                  <div className={styles.pocket}>
                    <MonthlyCost item={item} />
                  </div>
                  <h4>Iz ušteđevine</h4>
                  <dl className={styles.facts}>
                    {getSavingsUse(item).map(([label, value]) => (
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
