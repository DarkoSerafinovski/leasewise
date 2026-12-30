import { formatEuros } from "@/features/vehicle-calculator/format";
import type { AffordableVehicle } from "../types/affordable-vehicle";
import styles from "./monthly-cost.module.css";

/** Zaokruženi delovi čiji je zbir uvek jednak zaokruženom ukupnom iznosu. */
function roundParts(values: number[], total: number): number[] {
  const parts = values.map(Math.floor);
  const rest = total - parts.reduce((sum, value) => sum + value, 0);
  values
    .map((value, index) => ({ index, fraction: value % 1 }))
    .sort((a, b) => b.fraction - a.fraction)
    .slice(0, Math.max(rest, 0))
    .forEach(({ index }) => parts[index]++);
  return parts;
}

function getParts(item: AffordableVehicle) {
  const { plan, maintenanceMonthly, insuranceMonthly, hasKasko } = item;
  const total = Math.round(item.monthlyFromPocket ?? 0);
  const [installment, maintenance, insurance] = roundParts(
    [plan?.contribution ?? 0, maintenanceMonthly, insuranceMonthly],
    total,
  );
  const payment = formatEuros(plan?.monthlyPayment ?? 0);
  return {
    total,
    parts: [
      {
        key: "installment",
        label: "Rata",
        amount: installment,
        value: formatEuros(installment),
        note: !plan
          ? "Nema je, jer auto plaćate odmah"
          : plan.contribution === 0
            ? `Celu ratu od ${payment} plaća uloženi novac`
            : plan.contribution < plan.monthlyPayment
              ? `Vaš deo. Cela rata je ${payment}, ostalo plaća uloženi novac`
              : null,
      },
      {
        key: "maintenance",
        label: "Servisi",
        amount: maintenance,
        value:
          maintenanceMonthly > 0 ? formatEuros(maintenance) : "Nema podatka",
        note:
          maintenanceMonthly > 0
            ? null
            : "Nisu uneti za ovo vozilo, pa računajte na više",
      },
      {
        key: "insurance",
        label: "Osiguranje",
        amount: insurance,
        value: formatEuros(insurance),
        note: hasKasko ? "Obavezno i kasko" : "Samo obavezno, bez kaska",
      },
    ],
  };
}

/** Šta ulazi u iznos koji korisnik daje svakog meseca, a šta ne. */
export function MonthlyCost({ item }: { item: AffordableVehicle }) {
  const { total, parts } = getParts(item);
  return (
    <div className={styles.cost}>
      <p className={styles.total}>
        <strong>{formatEuros(total)}</strong> dajete svakog meseca
      </p>
      <div className={styles.bar} aria-hidden="true">
        {parts.map(({ key, amount }) => (
          <span key={key} data-part={key} style={{ flexGrow: amount }} />
        ))}
      </div>
      <dl className={styles.parts}>
        {parts.map(({ key, label, value, note }) => (
          <div key={key}>
            <dt data-part={key}>{label}</dt>
            <dd>{value}</dd>
            {note && <dd className={styles.note}>{note}</dd>}
          </div>
        ))}
      </dl>
      <p className={styles.fuel}>
        Gorivo nije uračunato. Za 1.000 km mesečno dodajte oko{" "}
        {formatEuros(item.fuelMonthly)}.
      </p>
    </div>
  );
}
