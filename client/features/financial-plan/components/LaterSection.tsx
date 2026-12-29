import { TimeChart } from "@/features/simulation-result/components/report/TimeChart";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatPercent } from "@/lib/format";
import type { FinancialPlan } from "../types/financial-plan";

/** Šta ako se posle poslednje rate isti iznos i dalje ulaže. */
export function LaterSection({
  later,
}: {
  later: NonNullable<FinancialPlan["later"]>;
}) {
  const { startMoney, monthlyAmount, expectedReturnPct, byMonth } = later;
  const tenYears = later.outcomes.find(({ years }) => years === 10);

  return (
    <section>
      <h2 className="text-3xl font-extrabold tracking-tight">
        Posle poslednje rate
      </h2>
      <p className="mt-2 mb-6 max-w-prose text-lg">
        {monthlyAmount > 0
          ? `Šta ako ${formatEuros(monthlyAmount)} mesečno, koliko je bila rata, nastavite da ulažete${startMoney > 0 ? `, uz ${formatEuros(startMoney)} koje već imate uloženo` : ""}.`
          : `Šta ako ${formatEuros(startMoney)}, koliko bi ostalo u ulaganju, ne dirate.`}
      </p>
      <TimeChart
        title="Koliko biste imali, posle poreza i provizije"
        axisLabel="meseci posle poslednje rate"
        initialMonth={120}
        series={[
          {
            label: `Očekivani prinos, ${formatPercent(expectedReturnPct)}`,
            color: "var(--primary)",
            values: byMonth.expected,
          },
          {
            label: "Upola manji prinos",
            color: "var(--chart-2)",
            values: byMonth.cautious,
          },
          {
            label: "Bez zarade",
            color: "var(--border-strong)",
            values: byMonth.saved,
          },
        ]}
      />
      {tenYears && (
        <p className="mt-4 max-w-prose text-subtle">
          Prinos niko ne garantuje. I cene rastu:{" "}
          {formatEuros(tenYears.expected)} posle 10 godina kupovalo bi koliko
          danas {formatEuros(tenYears.expectedToday)}, uz inflaciju od 3%
          godišnje.
        </p>
      )}
    </section>
  );
}
