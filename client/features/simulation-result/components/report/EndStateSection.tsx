import { formatMoney, formatMonths } from "@/lib/format";
import type { WealthTimelinePoint } from "../../types/SimulationInsights";
import { getTotal, HoldingsBar, type Holdings } from "./HoldingsBar";
import { SCENARIO_LABELS, type ReportData } from "./report-data";
import { NoteList, ReportSection } from "./ReportSection";
import { TimeChart } from "./TimeChart";

const money = (value: number) => formatMoney(Math.round(value));

function getNotes({ tco, riskAnalysis, scenario }: ReportData): string[] {
  const notes = [
    scenario === "self_funding"
      ? "Kupac za keš na kraju ima novac koji nije dao za obradu, i ono što biste vi doplaćivali iz svog džepa."
      : "Računamo da kupac za keš svakog meseca ulaže iznos vaše rate, u isti portfolio.",
    tco?.vehicleReturned
      ? "Kod zakupa vozilo nije vaše, pa se u vaše stanje ne računa ni dok ga vozite."
      : "Dok traje otplata, od vašeg stanja je oduzet preostali dug.",
    "Vrednost vozila je procena, a ulaganja su prikazana posle poreza i provizije.",
  ];
  const outcomes = riskAnalysis?.monteCarlo;
  if (outcomes && outcomes.mode !== "deterministic") {
    const { finalPortfolioValue, totalShortfall } = outcomes;
    const bad =
      totalShortfall.p90 > 0
        ? `novca na kraju nema i doplatite ${money(totalShortfall.p90)}`
        : `ostaje ${money(finalPortfolioValue.p10)}`;
    notes.unshift(
      `Prikazan je očekivani ishod. U lošem ${bad}, a u dobrom ostaje ${money(finalPortfolioValue.p90)}.`,
    );
  }
  return notes;
}

/** Vozilo i novac na kraju roka, uz keš i uz finansiranje, i put do tamo. */
export function EndStateSection({
  data,
  timeline,
}: {
  data: ReportData;
  timeline: WealthTimelinePoint[];
}) {
  const end = timeline[timeline.length - 1];
  const isRental = !!data.tco?.vehicleReturned;
  const label = SCENARIO_LABELS[data.scenario];
  const holdings: Holdings[] = [
    {
      label: SCENARIO_LABELS.cash,
      isHighlighted: false,
      vehicle: end.vehicleValue,
      cash: end.cashBuyerMoney,
    },
    {
      label,
      isHighlighted: true,
      vehicle: isRental ? null : end.vehicleValue,
      cash: end.financedMoney,
    },
  ];
  const highest = Math.max(...holdings.map(getTotal), 1);

  return (
    <ReportSection
      title="Koliko imate na kraju"
      description={`Vozilo i novac posle ${formatMonths(end.month)}, ako tržište ide po planu.`}
    >
      <ul className="space-y-7">
        {holdings.map((item) => (
          <HoldingsBar key={item.label} holdings={item} highest={highest} />
        ))}
      </ul>
      <TimeChart
        title="Vaše stanje kroz vreme"
        series={[
          {
            label: SCENARIO_LABELS.cash,
            color: "var(--border-strong)",
            values: timeline.map(
              (point) => (point.vehicleValue ?? 0) + point.cashBuyerMoney,
            ),
          },
          {
            label,
            color: "var(--primary)",
            values: timeline.map(
              (point) =>
                (isRental ? 0 : (point.vehicleValue ?? 0)) +
                point.financedMoney -
                point.remainingDebt,
            ),
          },
        ]}
      />
      <NoteList notes={getNotes(data)} />
    </ReportSection>
  );
}
