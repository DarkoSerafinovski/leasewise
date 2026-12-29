import { formatMoney, formatPercent } from "@/lib/format";
import type {
  Distribution,
  MonteCarloSummary,
  SimulationRiskAnalysis,
  StressSeverity,
} from "../../types/SimulationInsights";
import { localizeText } from "../../utils/reportFormat";
import { NoteList, ReportSection } from "./ReportSection";
import { StatusBadge, type StatusTone } from "./StatusBadge";
import styles from "./report.module.css";

const SEVERITY: Record<StressSeverity, { tone: StatusTone; label: string }> = {
  ok: { tone: "success", label: "Podnosi" },
  warning: { tone: "warning", label: "Oprez" },
  critical: { tone: "danger", label: "Ne podnosi" },
};

const formatRounded = (value: number) => formatMoney(Math.round(value));

/** Od 100 slučajeva; 0 i 100 samo kada je ishod zaista uvek isti. */
function toCasesOf100(pct: number): number {
  if (pct <= 0) return 0;
  if (pct >= 100) return 100;
  return Math.min(Math.max(Math.round(pct), 1), 99);
}

function Probability({ monteCarlo }: { monteCarlo: MonteCarloSummary }) {
  const cases = toCasesOf100(monteCarlo.successProbabilityPct);

  return (
    <div>
      <h3>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {cases} od 100
        </span>
        <span className="mt-2 block text-lg font-semibold">
          puta portfolio sam plaća sve rate
        </span>
      </h3>
      <div className={`my-5 ${styles.chances}`} aria-hidden="true">
        {Array.from({ length: 100 }, (_, index) => (
          <span
            key={index}
            className={styles.chance}
            data-success={index < cases}
          />
        ))}
      </div>
      <p className="text-subtle">
        Tačno {formatPercent(monteCarlo.successProbabilityPct)} od{" "}
        {monteCarlo.iterations.toLocaleString("sr-RS")} simuliranih tokova
        tržišta.
        {monteCarlo.medianDepletionMonth !== null &&
          ` Kada novca ponestane, to je najčešće oko ${Math.round(monteCarlo.medianDepletionMonth)}. meseca.`}
      </p>
    </div>
  );
}

/** Neto korist u lošem, očekivanom i dobrom ishodu, na zajedničkoj skali sa nulom. */
function BenefitRange({ p10, p50, p90 }: Omit<Distribution, "mean">) {
  const min = Math.min(p10, 0);
  const max = Math.max(p90, 0);
  const toPosition = (value: number) =>
    `${((value - min) / (max - min || 1)) * 100}%`;

  return (
    <div className={styles.range} aria-hidden="true">
      <div
        className={styles.span}
        style={{
          left: toPosition(p10),
          right: `calc(100% - ${toPosition(p90)})`,
        }}
      />
      <div className={styles.zero} style={{ left: toPosition(0) }} />
      <div className={styles.dot} style={{ left: toPosition(p50) }} />
    </div>
  );
}

function Outcomes({
  monteCarlo,
  processingFee,
}: {
  monteCarlo: MonteCarloSummary;
  processingFee: number;
}) {
  const { finalPortfolioValue, totalShortfall } = monteCarlo;
  // Kao u glavnom zaključku: korist je umanjena i za trošak obrade.
  const benefit = {
    p10: monteCarlo.netBenefit.p10 - processingFee,
    p50: monteCarlo.netBenefit.p50 - processingFee,
    p90: monteCarlo.netBenefit.p90 - processingFee,
  };
  const rows = [
    {
      label: "U odnosu na keš",
      values: [benefit.p10, benefit.p50, benefit.p90],
    },
    {
      label: "Portfolio na kraju",
      values: [
        finalPortfolioValue.p10,
        finalPortfolioValue.p50,
        finalPortfolioValue.p90,
      ],
    },
    {
      // Veća doplata je lošiji ishod, pa je redosled obrnut.
      label: "Doplata iz džepa",
      values: [totalShortfall.p90, totalShortfall.p50, totalShortfall.p10],
    },
  ];

  return (
    <div>
      <h3>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {formatRounded(Math.abs(benefit.p50))}
        </span>
        <span className="mt-2 block text-lg font-semibold">
          {benefit.p50 < 0 ? "skuplje" : "povoljnije"} od keša, kada tržište ide
          osrednje
        </span>
      </h3>
      <div className="my-5">
        <BenefitRange {...benefit} />
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th scope="col" className="py-2 pr-2 text-left">
              Ishod
            </th>
            {["Loš", "Osrednji", "Dobar"].map((name) => (
              <th key={name} scope="col" className="py-2 pl-2 text-right">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border">
              <th scope="row" className="py-2.5 pr-2 text-left font-normal">
                {row.label}
              </th>
              {row.values.map((value, index) => (
                <td
                  key={index}
                  className="py-2.5 pl-2 text-right font-semibold whitespace-nowrap"
                >
                  {formatRounded(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-subtle">
        Od lošeg ishoda je gore samo 10% tokova, a od dobrog bolje samo 10%.
      </p>
    </div>
  );
}

export function RiskSection({
  risk,
  processingFee,
}: {
  risk: SimulationRiskAnalysis;
  processingFee: number;
}) {
  const { monteCarlo, stressTests } = risk;
  // Bez volatilnosti postoji samo jedna putanja, pa verovatnoća nema smisla.
  const hasDistribution = monteCarlo.mode !== "deterministic";
  const { scenarios } = stressTests;
  const survived = scenarios.filter(({ severity }) => severity === "ok").length;

  return (
    <ReportSection
      title="Koliko je rizično"
      description="Šta se dešava ako tržište, kamata ili prihodi krenu lošije od očekivanog."
    >
      {hasDistribution ? (
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <Probability monteCarlo={monteCarlo} />
          <Outcomes monteCarlo={monteCarlo} processingFee={processingFee} />
        </div>
      ) : (
        <p>
          Verovatnoća uspeha nije izračunata jer nema podataka o volatilnosti
          portfolija.
        </p>
      )}

      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">
          Ako nešto krene po zlu
        </h3>
        <p className="mt-1 text-lg text-subtle">
          Plan bez problema podnosi {survived} od {scenarios.length} loših
          scenarija.
        </p>
        <ul className="mt-4 grid gap-x-12 lg:grid-cols-2">
          {scenarios.map((scenario) => (
            <li key={scenario.key} className="border-t border-border py-4">
              <div className="flex items-start justify-between gap-4">
                <h4 className="text-lg leading-snug font-bold">
                  {scenario.label}
                </h4>
                <StatusBadge {...SEVERITY[scenario.severity]} />
              </div>
              <p className="mt-1 text-subtle">
                {localizeText(scenario.summary)}
              </p>
              <NoteList notes={scenario.notes} />
            </li>
          ))}
        </ul>
      </div>

      <NoteList
        notes={[
          `Računato uz očekivani prinos od ${formatPercent(monteCarlo.expectedAnnualReturnPct)} i volatilnost od ${formatPercent(monteCarlo.annualVolatilityPct)} godišnje. Očekivani prinos je za svaki instrument niži od proseka za 5 i 10 godina.`,
          ...monteCarlo.notes,
        ]}
      />
    </ReportSection>
  );
}
