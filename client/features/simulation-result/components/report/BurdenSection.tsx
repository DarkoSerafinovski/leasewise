import { formatMoney, formatPercent } from "@/lib/format";
import type { InstallmentBurden } from "../../types/SimulationInsights";
import { NoteList, ReportSection } from "./ReportSection";
import { TimeChart } from "./TimeChart";

const SCENARIO_COLORS = ["var(--chart-2)", "var(--primary)", "var(--chart-4)"];

const formatShare = (value: number) =>
  formatPercent(Math.round(value * 10) / 10);

const describeGrowth = (growthPct: number) =>
  growthPct === 0
    ? "Plata se ne menja"
    : `Plata raste ${formatPercent(growthPct)} godišnje`;

/** Koliki deo plate ide na ratu, od prve do poslednje godine. */
export function BurdenSection({
  burden,
  months,
  isSelfFunding,
}: {
  burden: InstallmentBurden;
  months: number;
  isSelfFunding: boolean;
}) {
  const { scenarios, rateRise, monthlyPayment, monthlyIncome } = burden;
  const [flat, inflation] = scenarios;
  const years = flat.yearlySharePct.length;
  const lastShare = inflation.yearlySharePct[years - 1];
  // Plata raste jednom godišnje, pa je udeo isti za svih 12 rata te godine.
  const toMonths = (yearly: number[]) =>
    Array.from(
      { length: months + 1 },
      (_, month) => yearly[Math.max(Math.ceil(month / 12) - 1, 0)],
    );

  const notes = [
    "Rast plate niko ne može da garantuje, zato računajte i sa varijantom bez rasta.",
    `${formatPercent(inflation.growthPct)} je cilj Narodne banke za rast cena: tada plata samo prati cene. Brži rast je naša pretpostavka.`,
    "Računa se samo ova rata, bez vaših drugih obaveza.",
  ];
  if (isSelfFunding) {
    notes.unshift(
      "Kod self-fundinga rate plaća uloženi novac. Ovo važi ako ulaganje podbaci, pa ih plaćate sami.",
    );
  }

  return (
    <ReportSection
      title="Rata i vaša plata kroz godine"
      description={
        rateRise
          ? "Plata obično raste, pa vremenom na ratu odlazi njen manji deo, ako kamata ne poraste."
          : "Rata ostaje ista, a plata obično raste, pa vremenom odlazi njen manji deo."
      }
    >
      <div>
        <p>
          <span className="block text-5xl leading-none font-extrabold tracking-tight">
            {formatShare(flat.yearlySharePct[0])}
          </span>
          <span className="mt-2 block text-lg font-semibold">
            plate ide na ovu ratu u prvoj godini: {formatMoney(monthlyPayment)}{" "}
            od {formatMoney(monthlyIncome)}
          </span>
        </p>
        {years > 1 && (
          <p className="mt-3 max-w-prose">
            Ako plata samo prati rast cena, u poslednjoj godini to je{" "}
            {formatShare(lastShare)}. Ako se ne menja, ostaje isto.
          </p>
        )}
        {rateRise && (
          <p className="mt-3 max-w-prose border-2 border-warning p-5">
            Kamata je promenljiva, pa ni rata nije stalna. Ako kamata poraste za{" "}
            {rateRise.ratePp} procentna poena, rata je{" "}
            <strong>{formatMoney(rateRise.monthlyPayment)}</strong>, a to je{" "}
            <strong>{formatShare(rateRise.sharePct)}</strong> današnje plate.
          </p>
        )}
      </div>
      {years > 1 && (
        <TimeChart
          title="Deo plate koji ide na ratu"
          formatValue={formatShare}
          series={scenarios.map(({ growthPct, yearlySharePct }, index) => ({
            label: describeGrowth(growthPct),
            color: SCENARIO_COLORS[index],
            values: toMonths(yearlySharePct),
          }))}
        />
      )}
      <NoteList notes={notes} />
    </ReportSection>
  );
}
