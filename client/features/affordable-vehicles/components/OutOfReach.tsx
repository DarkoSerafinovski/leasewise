import Link from "next/link";
import { formatEuros } from "@/features/vehicle-calculator/format";
import type { AffordableVehicle } from "../types/affordable-vehicle";
import styles from "../page/affordable.module.css";

function describeMissing({
  missing,
  isLimitedByIncome,
}: AffordableVehicle): string {
  const options = [
    missing?.savings && `${formatEuros(missing.savings)} ušteđevine`,
    missing?.monthly && `${formatEuros(missing.monthly)} mesečno`,
  ].filter(Boolean);
  const text =
    options.length > 0
      ? `još ${options.join(" ili ")}`
      : isLimitedByIncome
        ? "veća primanja ili manje postojećih rata"
        : "više ušteđevine i veći mesečni iznos";
  return isLimitedByIncome
    ? `rata je prevelika za vaša primanja, potrebno je ${text}`
    : text;
}

/** Bez crteža: ovde je bitno samo koliko nedostaje. */
export function OutOfReach({ vehicles }: { vehicles: AffordableVehicle[] }) {
  return (
    <section className={styles.group}>
      <h2>
        Za sada ne <span>{vehicles.length}</span>
      </h2>
      <p className={styles.groupText}>
        Koliko vam nedostaje za svako od njih. Dovoljno je jedno od dva.
      </p>
      <ul className={styles.missing}>
        {vehicles.map((item) => (
          <li key={item.id}>
            <Link href={`/assets/${item.id}`} prefetch={false}>
              {item.vehicle.make} {item.vehicle.model}
            </Link>
            <span className={styles.soft}>{formatEuros(item.total_price)}</span>
            <strong>{describeMissing(item)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
