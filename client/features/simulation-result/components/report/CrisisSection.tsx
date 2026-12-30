"use client";

import { useState } from "react";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import type {
  CrisisScenario,
  CrisisStatus,
  CrisisTest,
} from "../../types/SimulationInsights";
import { NoteList, ReportSection } from "./ReportSection";
import { StatusBadge, type StatusTone } from "./StatusBadge";
import { TimeChart } from "./TimeChart";

const STATUS: Record<CrisisStatus, { tone: StatusTone; label: string }> = {
  ok: { tone: "success", label: "Izdržava" },
  caution: { tone: "warning", label: "Uz napor" },
  bad: { tone: "danger", label: "Ne izdržava" },
};

const money = (value: number) => formatMoney(Math.round(value));

function describeCash(advantage: number): string {
  const difference = Math.round(advantage);
  if (difference === 0) return "isto";
  return `${money(Math.abs(difference))} ${difference > 0 ? "više" : "manje"}`;
}

function getFacts(
  scenario: CrisisScenario,
  isSelfFunding: boolean,
): Array<[label: string, value: string]> {
  const { depletedMonth, paidFromPocket, coversAll, monthsCovered } = scenario;
  const facts: Array<[string, string]> = [
    ["Novac kada je najgore", money(scenario.moneyAtLowest)],
    [
      "Bez ijednog prihoda plaćate",
      coversAll
        ? "sve do kraja roka"
        : monthsCovered === 0
          ? "nijedan mesec"
          : formatMonths(monthsCovered),
    ],
    ["Rata", formatMoney(scenario.monthlyPayment)],
  ];
  if (isSelfFunding) {
    facts.push([
      "Rate iz svog džepa",
      paidFromPocket < 1
        ? "ne plaćate"
        : `${money(paidFromPocket)}${depletedMonth === null ? "" : `, od ${depletedMonth + 1}. meseca`}`,
    ]);
  }
  facts.push(["Na kraju, prema kešu", describeCash(scenario.advantageVsCash)]);
  return facts;
}

function describeRecovery({
  dropPct,
  lowestMonth,
  recoveredMonth,
}: CrisisScenario): string {
  if (dropPct === 0) return "Vaše ulaganje u ovoj krizi ne pada.";
  const bottom = `Dno je u ${lowestMonth}. mesecu`;
  return recoveredMonth === null
    ? `${bottom}, a do kraja roka se ne vrati na početnu vrednost.`
    : `${bottom}, a na početnu vrednost se vrati u ${recoveredMonth}. mesecu.`;
}

function getNotes(test: CrisisTest, isSelfFunding: boolean): string[] {
  const notes = [
    "Kriza počinje odmah posle kupovine. Mesečna kretanja su stvarna, u evrima: američke akcije, obveznice evropskih firmi, zlato i robe. Posle krize ulaganje donosi očekivani prinos.",
    "Kriptovalute 2008. nisu postojale, pa je za njih uzet pad bitkoina iz 2018. godine, bez oporavka.",
    "Računa se da u najgorem mesecu ostanete bez prihoda i da sve prodate, posle poreza i provizije. Plan izdržava ako taj novac plaća bar 6 meseci, a uz napor ako plaća bar 3.",
    "Kriza pogađa i ulaganja kupca za keš, pa je i njegov iznos manji.",
  ];
  if (test.otherObligations > 0) {
    notes.push(
      `Uz ratu su uračunate i vaše ostale mesečne obaveze: ${money(test.otherObligations)}.`,
    );
  }
  if (test.isRateFixed) {
    notes.push("Kamata je fiksna, pa rast kamata ne menja vašu ratu.");
  }
  if (isSelfFunding) {
    notes.push(
      "Kod self-fundinga plan prolazi uz napor čim deo rata morate sami da platite.",
    );
  }
  if (!test.usesSavings) {
    notes.push(
      "Ušteđevina nije uneta na profilu, pa se računa samo novac koji ostaje posle učešća, kao da imate celu cenu vozila.",
    );
  }
  if (test.usesSavings) {
    notes.push(
      "Meseci bez prihoda i rate iz svog džepa računaju se iz ušteđevine sa profila, a poređenje sa kešom kao da imate celu cenu vozila.",
    );
  }
  return notes;
}

/** Krize 2008. i 2020. i zajednički pad berze i rast kamate. */
export function CrisisSection({
  test,
  isSelfFunding,
}: {
  test: CrisisTest;
  isSelfFunding: boolean;
}) {
  const [shownKey, setShownKey] = useState(test.scenarios[0].key);
  const shown =
    test.scenarios.find(({ key }) => key === shownKey) ?? test.scenarios[0];
  const coversOneInstallment =
    test.expectedMoneyByMonth[0] >= test.scenarios[0].monthlyPayment;
  const survived = test.scenarios.filter(({ status }) => status === "ok");

  return (
    <ReportSection
      title="Ako dođe kriza"
      description="Šta bi sa vašim planom uradile krize iz 2008. i 2020. da počnu odmah posle kupovine, i da li biste imali od čega da plaćate rate."
    >
      <p>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {survived.length} od {test.scenarios.length}
        </span>
        <span className="mt-2 block text-lg font-semibold">
          loša scenarija vaš plan podnosi bez problema
        </span>
      </p>

      {test.usesSavings && !coversOneInstallment && (
        <p className="border-2 border-warning p-5 font-semibold">
          Kada od ušteđevine sa vašeg profila platite učešće i obradu, ne ostaje
          vam ni za jednu ratu. Ako je podatak zastareo, izmenite ga na profilu
          i pokrenite novu simulaciju.
        </p>
      )}

      <ul className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
        {test.scenarios.map((scenario) => (
          <li key={scenario.key} className="border-t border-border pt-4">
            <StatusBadge {...STATUS[scenario.status]} />
            <h3 className="mt-3 text-lg leading-snug font-bold">
              {scenario.label}
            </h3>
            <p className="mt-2 text-3xl font-extrabold tracking-tight">
              {scenario.dropPct === 0
                ? "Bez pada"
                : `−${formatPercent(scenario.dropPct)}`}
            </p>
            <p className="mt-1 text-subtle">{describeRecovery(scenario)}</p>
            <dl className="mt-3">
              {getFacts(scenario, isSelfFunding).map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-border py-2"
                >
                  <dt className="text-subtle">{label}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              aria-pressed={scenario.key === shown.key}
              onClick={() => setShownKey(scenario.key)}
              className="mt-3 font-semibold text-primary underline underline-offset-4 aria-pressed:text-foreground aria-pressed:no-underline"
            >
              {scenario.key === shown.key
                ? "Prikazano na grafikonu"
                : "Prikaži na grafikonu"}
            </button>
          </li>
        ))}
      </ul>

      <TimeChart
        key={shown.key}
        title={`Vaš novac po mesecima: ${shown.label}`}
        initialMonth={shown.lowestMonth}
        series={[
          {
            label: "Bez krize",
            color: "var(--chart-2)",
            values: test.expectedMoneyByMonth,
          },
          {
            label: "U krizi",
            color: "var(--primary)",
            values: shown.moneyByMonth,
          },
        ]}
      />
      <NoteList notes={getNotes(test, isSelfFunding)} />
    </ReportSection>
  );
}
