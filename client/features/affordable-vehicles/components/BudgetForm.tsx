import Link from "next/link";
import { RangeField } from "@/features/landing/components/RangeField";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatMonths, formatPercent } from "@/lib/format";
import type { Budget } from "../types/affordable-vehicle";
import styles from "../page/affordable.module.css";

export const SAVINGS_LIMITS = { max: 100_000, step: 500 };

export function BudgetForm({
  budget,
  hasProfileIncome,
  onChange,
}: {
  budget: Budget;
  /** Primanja i rate su sa profila, pa se ovde ne unose. */
  hasProfileIncome: boolean;
  onChange: (budget: Budget) => void;
}) {
  const set = (changes: Partial<Budget>) => onChange({ ...budget, ...changes });

  return (
    <div className={styles.form}>
      <RangeField
        label="Imate ušteđeno"
        value={budget.savings}
        display={formatEuros(budget.savings)}
        min={0}
        {...SAVINGS_LIMITS}
        onChange={(savings) => set({ savings })}
      />
      <RangeField
        label="Mesečno za auto, bez goriva"
        value={budget.monthlyBudget}
        display={formatEuros(budget.monthlyBudget)}
        min={0}
        max={1_500}
        step={10}
        onChange={(monthlyBudget) => set({ monthlyBudget })}
      />
      <RangeField
        label="Rok otplate"
        value={budget.months}
        display={formatMonths(budget.months)}
        min={12}
        max={84}
        step={12}
        onChange={(months) => set({ months })}
      />
      <div>
        <RangeField
          label="Prinos na uloženi novac"
          value={budget.annualReturnPct}
          display={formatPercent(budget.annualReturnPct)}
          min={0}
          max={10}
          step={0.5}
          onChange={(annualReturnPct) => set({ annualReturnPct })}
        />
        <p className={styles.hint}>
          Uz 4% godišnje računamo oprezno. Prinos nije zagarantovan.
        </p>
      </div>
      {hasProfileIncome ? (
        <p className={styles.hint}>
          Računamo i sa {budget.isBusiness ? "zaradom firme" : "primanjima"} sa{" "}
          <Link href="/dashboard/profile" className={styles.link}>
            profila
          </Link>
          : {formatEuros(budget.monthlyIncome)} mesečno
          {budget.monthlyDebt > 0 &&
            `, uz ${formatEuros(budget.monthlyDebt)} postojećih obaveza`}
          .
        </p>
      ) : (
        <>
          <RangeField
            label="Mesečna primanja"
            value={budget.monthlyIncome}
            display={
              budget.monthlyIncome > 0
                ? formatEuros(budget.monthlyIncome)
                : "Nisu uneta"
            }
            min={0}
            max={10_000}
            step={50}
            onChange={(monthlyIncome) => set({ monthlyIncome })}
          />
          {budget.monthlyIncome > 0 ? (
            <RangeField
              label="Rate koje već plaćate"
              value={budget.monthlyDebt}
              display={formatEuros(budget.monthlyDebt)}
              min={0}
              max={3_000}
              step={10}
              onChange={(monthlyDebt) => set({ monthlyDebt })}
            />
          ) : (
            <p className={styles.hint}>
              Nije obavezno. Uz primanja izbacujemo ponude čija je rata za vas
              prevelika.
            </p>
          )}
        </>
      )}
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={budget.includeRental}
          onChange={(event) => set({ includeRental: event.target.checked })}
        />
        Može i zakup, pa auto na kraju vraćam
      </label>
    </div>
  );
}
