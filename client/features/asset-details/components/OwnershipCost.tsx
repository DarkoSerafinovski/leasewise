import { useState } from "react";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { RangeField } from "@/features/landing/components/RangeField";
import { useVehicleTco } from "@/features/assets-catalog/hooks/useVehicles";
import type { AssetDetails } from "@/features/assets-catalog/types/assets";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMoney, formatPercent } from "@/lib/format";
import styles from "./ownership-cost.module.css";

const MAX_YEARS = 20;

const formatEuros = (value: number) => formatMoney(Math.round(value));

const formatYears = (years: number) => {
  const lastTwo = years % 100;
  const last = years % 10;
  if (last === 1 && lastTwo !== 11) return `${years} godinu`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `${years} godine`;
  }
  return `${years} godina`;
};

/** Trošak držanja i vrednost vozila za broj godina koji korisnik izabere. */
export function OwnershipCost({ asset }: { asset: AssetDetails }) {
  const [years, setYears] = useState(3);
  const { data, error } = useVehicleTco(asset.id, years);
  const { marketCategory: category } = asset;

  // Vozilo može i da dobija na vrednosti (npr. oldtajmer), pa je zbir negativan.
  const total = data?.summary.total_tco ?? null;
  const isGain = total !== null && total < 0;
  const loss = data?.value_projection.depreciation_loss ?? 0;
  const upkeep = data?.operating_costs.total_maintenance_and_insurance ?? 0;
  const parts = [
    { label: loss < 0 ? "Rast vrednosti" : "Pad vrednosti", value: loss },
    { label: "Održavanje i osiguranje", value: upkeep },
  ];
  const largest = Math.max(...parts.map(({ value }) => Math.abs(value)), 1);

  return (
    <section className={styles.cost}>
      <div className={styles.head}>
        <h2>Koliko košta da ga vozite?</h2>
        <RangeField
          label="Vozite ga"
          value={years}
          display={formatYears(years)}
          min={1}
          max={MAX_YEARS}
          step={1}
          onChange={setYears}
        />
      </div>

      {error ? (
        <p className="font-semibold">
          {getApiErrorMessage(error, "Obračun trenutno nije dostupan.")}
        </p>
      ) : (
        <div className={styles.result}>
          <div aria-live="polite">
            <p className={styles.figure}>
              <AnimatedNumber
                value={data ? Math.abs(data.summary.monthly_avg) : null}
                format={formatEuros}
              />
            </p>
            <p>
              {isGain ? "mesečno dobijate" : "mesečno, bez goriva i kamate"}
            </p>
            <p className={styles.left}>
              Posle toga vredi oko{" "}
              <strong>
                <AnimatedNumber
                  value={data?.value_projection.future_value ?? null}
                  format={formatEuros}
                />
              </strong>
            </p>
          </div>
          <dl className={styles.parts}>
            {parts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <AnimatedNumber
                    value={data ? Math.abs(value) : null}
                    format={formatEuros}
                  />
                </dd>
                <span
                  aria-hidden="true"
                  className={styles.bar}
                  style={{ width: `${(Math.abs(value) / largest) * 100}%` }}
                />
              </div>
            ))}
            <div>
              <dt className="font-bold">
                {isGain ? "Ukupna dobit" : "Ukupno"}
              </dt>
              <dd>
                <AnimatedNumber
                  value={total === null ? null : Math.abs(total)}
                  format={formatEuros}
                />
              </dd>
            </div>
          </dl>
        </div>
      )}

      {category && (
        <p className={styles.note}>
          Računato za kategoriju „{category.category_name}“:{" "}
          {category.is_appreciation ? "rast" : "pad"} vrednosti od{" "}
          {formatPercent(Number(category.year_1_pct) * 100)} u prvoj godini, a
          zatim prosečno {formatPercent(Number(category.annual_avg_pct) * 100)}{" "}
          godišnje.
          {data?.factors.maintenance_bonus_applied &&
            " Uračunat je i bonus za redovno održavanje."}
        </p>
      )}
    </section>
  );
}
