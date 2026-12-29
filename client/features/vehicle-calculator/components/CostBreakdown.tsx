import { formatEuros } from "../format";
import type { VehicleCostResult } from "../types/vehicle-cost";
import styles from "../page/calculator.module.css";

interface CostBreakdownProps {
  breakdown: VehicleCostResult["monthlyBreakdown"];
  isElectric: boolean;
}

/** Mesečni trošak po stavkama, od najveće ka najmanjoj. */
export function CostBreakdown({ breakdown, isElectric }: CostBreakdownProps) {
  const items = [
    { label: "Pad vrednosti", value: breakdown.depreciation },
    { label: isElectric ? "Struja" : "Gorivo", value: breakdown.energy },
    { label: "Kasko", value: breakdown.kasko },
    { label: "Servisi", value: breakdown.maintenance },
    { label: "Registracija", value: breakdown.registration },
    { label: "Gume", value: breakdown.tires },
  ].sort((a, b) => b.value - a.value);
  const largest = Math.max(items[0].value, 1);

  return (
    <dl className={styles.breakdown}>
      {items.map(({ label, value }) => (
        <div key={label} className={styles.breakdownRow}>
          <dt>{label}</dt>
          <dd>{formatEuros(value)}</dd>
          <div
            aria-hidden="true"
            className={styles.bar}
            style={{ width: `${(value / largest) * 100}%` }}
          />
        </div>
      ))}
    </dl>
  );
}
