import { formatMoney, formatMonths } from "@/lib/format";
import type {
  ScenarioKey,
  ScenarioTco,
  SimulationTco,
} from "../../types/SimulationInsights";
import { formatDeduction } from "../../utils/reportFormat";
import { SCENARIO_LABELS } from "./report-data";
import { ReportSection } from "./ReportSection";
import styles from "./report.module.css";

const ORDER: ScenarioKey[] = ["cash", "financed", "self_funding"];

interface Scenario {
  key: ScenarioKey;
  cost: ScenarioTco;
}

/** Zarada (ili gubitak) od ulaganja umesto kupovine za keš, kao promena troška. */
function formatInvestmentEffect(cost: ScenarioTco): string {
  const effect = cost.economicCost - cost.totalCostOfOwnership;
  return effect <= 0
    ? formatDeduction(Math.abs(effect))
    : `+${formatMoney(effect)}`;
}

function CostTable({
  scenarios,
  vehicleReturned,
}: {
  scenarios: Scenario[];
  vehicleReturned: boolean;
}) {
  const rows: Array<[label: string, format: (scenario: Scenario) => string]> = [
    [
      "Cena vozila, ili učešće i rate",
      ({ cost }) => formatMoney(cost.acquisitionCost),
    ],
    ["Trošak obrade", ({ cost }) => formatMoney(cost.processingFee)],
    [
      "Osiguranje, održavanje i porez",
      ({ cost }) => formatMoney(cost.operatingCosts),
    ],
    [
      "Vrednost vozila na kraju",
      ({ key, cost }) =>
        vehicleReturned && key !== "cash"
          ? "Vraćate vozilo"
          : formatDeduction(cost.residualValue),
    ],
    [
      "Zarada na uloženom novcu",
      ({ key, cost }) => (key === "cash" ? "-" : formatInvestmentEffect(cost)),
    ],
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-foreground align-bottom">
            <th scope="col" className="py-2 pr-3 text-left">
              Od čega se sastoji
            </th>
            {scenarios.map(({ key }) => (
              <th key={key} scope="col" className="py-2 pl-4 text-right">
                {SCENARIO_LABELS[key]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, format]) => (
            <tr key={label} className="border-b border-border">
              <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                {label}
              </th>
              {scenarios.map((scenario) => (
                <td
                  key={scenario.key}
                  className="py-2.5 pl-4 text-right font-semibold sm:whitespace-nowrap"
                >
                  {format(scenario)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-extrabold">
            <th scope="row" className="py-3 pr-3 text-left">
              Stvarni (ekonomski) trošak
            </th>
            {scenarios.map(({ key, cost }) => (
              <td key={key} className="py-3 pl-4 text-right whitespace-nowrap">
                {formatMoney(cost.economicCost)}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function CostComparison({ tco }: { tco: SimulationTco }) {
  const scenarios = ORDER.flatMap((key) => {
    const cost = tco.scenarios[key];
    return cost ? [{ key, cost }] : [];
  });
  const costs = scenarios.map(({ cost }) => cost.economicCost);
  const highest = Math.max(...costs, 1);
  const lowest = Math.min(...costs);

  return (
    <ReportSection
      title="Šta vas stvarno košta"
      description={`Svi troškovi za ${formatMonths(tco.horizonMonths)}, umanjeni za vrednost vozila koje vam ostaje i zaradu novca dok je uložen.`}
    >
      <ul className="space-y-5">
        {scenarios.map(({ key, cost }) => {
          const isBest = tco.cheapestScenario === key;
          const difference = Math.round(cost.economicCost - lowest);
          return (
            <li key={key}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-lg font-bold">{SCENARIO_LABELS[key]}</h3>
                <p>
                  <span className="text-subtle">
                    {isBest
                      ? "najpovoljnije"
                      : difference > 0 && `${formatMoney(difference)} skuplje`}
                  </span>{" "}
                  <strong className="ml-2 text-2xl font-extrabold tracking-tight">
                    {formatMoney(Math.round(cost.economicCost))}
                  </strong>
                </p>
              </div>
              <div
                aria-hidden="true"
                className={`mt-1.5 ${styles.bar}`}
                data-best={isBest}
                style={{
                  width: `${(Math.max(cost.economicCost, 0) / highest) * 100}%`,
                }}
              />
            </li>
          );
        })}
      </ul>
      <CostTable
        scenarios={scenarios}
        vehicleReturned={!!tco.vehicleReturned}
      />
    </ReportSection>
  );
}
