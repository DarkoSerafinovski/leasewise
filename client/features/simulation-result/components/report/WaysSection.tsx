import Link from "next/link";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import { formatMoney, formatPercent } from "@/lib/format";
import type {
  ComparedWay,
  FinancingComparison,
  FinancingWay,
} from "../../types/SimulationInsights";
import { getTotal, HoldingsBar, type Holdings } from "./HoldingsBar";
import type { ReportData, SimulatedTerms } from "./report-data";
import { NoteList, ReportSection } from "./ReportSection";

const TITLE = "Keš, kredit i lizing uporedo";

const WAY_LABELS: Record<FinancingWay, string> = {
  cash: "Kupovina za keš",
  loan: "Kredit",
  financial_lease: "Finansijski lizing",
  operating_lease: "Operativni lizing",
};

const money = (value: number) => formatMoney(Math.round(value));

/** Šta bi korisnik dobio najboljim načinom u odnosu na svoj izbor. */
function getSummary({ ways }: FinancingComparison): string {
  const best = ways[0];
  const chosen = ways.find(({ isChosen }) => isChosen);
  const difference = chosen
    ? Math.round(best.totalAtEnd - chosen.totalAtEnd)
    : 0;
  if (difference <= 0) {
    return "Uz ove uslove na kraju najviše imate sa ponudom koju ste izabrali.";
  }
  return `Na kraju najviše imate uz ${
    best.way === "cash" ? "kupovinu za keš" : WAY_LABELS[best.way].toLowerCase()
  }: ${money(difference)} više nego sa ponudom koju ste izabrali.`;
}

function describeCashDifference(advantage: number): string {
  const difference = Math.round(advantage);
  if (difference === 0) return "isto";
  return `${money(Math.abs(difference))} ${difference > 0 ? "više" : "manje"}`;
}

function getFacts(item: ComparedWay): Array<[label: string, value: string]> {
  const facts: Array<[string, string]> = [
    ["Plaćate odmah", money(item.upfront)],
  ];
  if (item.way === "cash") return facts;
  facts.push(
    ["Rata", money(item.monthlyPayment)],
    ["Kamata", formatPercent(item.annualRatePct)],
    ["Prema kešu", describeCashDifference(item.advantageVsCash)],
  );
  if (item.taxSavingsVsCash !== null) {
    facts.push([
      "Porez prema kešu",
      describeCashDifference(-item.taxSavingsVsCash),
    ]);
  }
  if (item.depletedMonth !== null) {
    facts.push(["Doplaćujete rate", `od ${item.depletedMonth + 1}. meseca`]);
  }
  return facts;
}

function getNotes(
  { ways }: FinancingComparison,
  { scenario, taxShield }: ReportData,
): string[] {
  const notes = [
    scenario === "self_funding"
      ? "Kod svake ponude rate plaća uloženi novac, u istom portfoliju i sa istom rezervom."
      : "Kod svake ponude rate plaćate sami, a novac koji niste dali za vozilo ostaje uložen u istom portfoliju.",
    "Svi kreću od istog novca kao vi: kome je potrebno manje iz džepa nego vama, razliku ulaže, a kome je potrebno više, toliko ima manje.",
    "Za ostale vrste je uzeta ponuda sa najnižom kamatom i obradom za ovo vozilo, učešće i rok.",
  ];
  if (ways.some(({ way }) => way !== "cash")) {
    notes.push(
      "Prednost finansiranja zavisi od prinosa: što više novca ostane uloženo, veći je i rizik.",
    );
  }
  if (ways.some(({ vehicleReturned }) => vehicleReturned)) {
    notes.push(
      "Kod zakupa nisu uračunati ograničenje kilometraže i naknade pri vraćanju vozila.",
    );
  }
  if (taxShield) {
    notes.push("Razlika u porezu nije uračunata u krajnje iznose.");
  }
  if (ways.some(({ isVariable }) => isVariable)) {
    notes.push(
      "Promenljiva kamata je računata po današnjoj vrednosti i može da poraste.",
    );
  }
  return notes;
}

/** Isto vozilo na četiri načina, od onog sa kojim na kraju imate najviše. */
export function WaysSection({
  data,
  comparison,
  terms,
}: {
  data: ReportData;
  comparison: FinancingComparison;
  terms?: SimulatedTerms;
}) {
  const rows = comparison.ways.map((item) => ({
    item,
    holdings: {
      label: WAY_LABELS[item.way],
      vehicle: item.vehicleReturned ? null : item.vehicleAtEnd,
      cash: item.moneyAtEnd,
      isHighlighted: item.isChosen,
    } satisfies Holdings,
  }));
  const highest = Math.max(
    ...rows.map(({ holdings }) => getTotal(holdings)),
    1,
  );

  return (
    <ReportSection title={TITLE} description={getSummary(comparison)}>
      <ul className="space-y-9">
        {rows.map(({ item, holdings }) => (
          <HoldingsBar
            key={item.way}
            holdings={holdings}
            highest={highest}
            subtitle={
              <>
                {item.providerName}
                {item.isChosen && (
                  <strong className="ml-3 whitespace-nowrap text-foreground">
                    vaš izbor
                  </strong>
                )}
              </>
            }
          >
            <dl className="mt-1 flex flex-wrap gap-x-8 gap-y-1">
              {getFacts(item).map(([label, value]) => (
                <div key={label} className="flex items-center gap-2">
                  <dt className="text-subtle">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
              {terms && item.productId && !item.isChosen && (
                <div>
                  <dt className="sr-only">Ponuda</dt>
                  <dd>
                    <Link
                      href={`/assets/${terms.assetId}/financing/${item.productId}?${toTermsQuery(terms.financing)}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      Pogledajte ponudu
                      <span className="sr-only">
                        : {holdings.label}, {item.providerName}
                      </span>
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </HoldingsBar>
        ))}
      </ul>
      {comparison.unavailable.length > 0 && (
        <ul className="space-y-1 border-2 border-border p-5">
          {comparison.unavailable.map(({ way, reason }) => (
            <li key={way}>
              <strong>{WAY_LABELS[way]} nije u poređenju.</strong> {reason}
            </li>
          ))}
        </ul>
      )}
      <NoteList notes={getNotes(comparison, data)} />
    </ReportSection>
  );
}

/** Drži mesto dok poređenje svežeg rezultata ne stigne. */
export function WaysSectionLoading() {
  return (
    <ReportSection title={TITLE}>
      <div
        className="h-96 animate-pulse bg-muted"
        role="status"
        aria-label="Računamo ostale načine"
      />
    </ReportSection>
  );
}
