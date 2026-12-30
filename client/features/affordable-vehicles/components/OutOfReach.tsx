import { useState } from "react";
import Link from "next/link";
import { formatEuros } from "@/features/vehicle-calculator/format";
import type { AffordableVehicle } from "../types/affordable-vehicle";
import styles from "../page/affordable.module.css";

/** Server ih ređa od najbližeg, pa su na početku ona koja su skoro moguća. */
const SHOWN_VEHICLES = 10;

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
  const [isOpen, setIsOpen] = useState(false);
  const shown = isOpen ? vehicles : vehicles.slice(0, SHOWN_VEHICLES);
  return (
    <section className={styles.group}>
      <h2>
        Za sada ne <span>{vehicles.length}</span>
      </h2>
      <p className={styles.groupText}>
        Koliko vam nedostaje za svako od njih. Dovoljno je jedno od dva.
      </p>
      <ul className={styles.missing}>
        {shown.map((item) => (
          <li key={item.id}>
            <Link href={`/assets/${item.id}`} prefetch={false}>
              {item.vehicle.make} {item.vehicle.model}
            </Link>
            <span className={styles.soft}>{formatEuros(item.total_price)}</span>
            <strong>{describeMissing(item)}</strong>
          </li>
        ))}
      </ul>
      {shown.length < vehicles.length && (
        <button
          type="button"
          className={styles.more}
          onClick={() => setIsOpen(true)}
        >
          Prikažite svih {vehicles.length}
        </button>
      )}
    </section>
  );
}
