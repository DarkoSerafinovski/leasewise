import { formatMoney } from "@/lib/format";
import type {
  VehicleDebt,
  WealthTimelinePoint,
} from "../../types/SimulationInsights";
import { NoteList, ReportSection } from "./ReportSection";
import { TimeChart } from "./TimeChart";

const VEHICLE_COLOR = "var(--primary)";
const DEBT_COLOR = "var(--chart-2)";

const NOTES = [
  "Vrednost vozila je procena. Prava cena zavisi od stanja, kilometraže i toga koliko brzo hoćete da prodate.",
  "Naknada za prevremenu otplatu nije uračunata, a njen iznos je u odeljku „Ako vratite dug pre roka“.",
  "Kod finansijskog lizinga je vozilo do kraja u vlasništvu lizing kuće, a kod kredita može da bude založeno, pa se o prodaji prvo dogovorite sa njima.",
  "Uloženi novac nije uračunat. On ostaje vaš i može da pokrije manjak.",
];

const describeStart = (month: number, last: number) =>
  month === 0
    ? "Od početka"
    : month >= last
      ? "Tek na kraju"
      : `Od ${month}. meseca`;

function describeCautious(debt: VehicleDebt, last: number): string {
  const { coveredFromMonth, cautiousCoveredFromMonth, saleDiscountPct } = debt;
  const start = describeStart(cautiousCoveredFromMonth, last);
  return cautiousCoveredFromMonth === coveredFromMonth
    ? `Isto važi i ako ga prodate ${saleDiscountPct}% jeftinije od procene.`
    : `Ako ga prodate ${saleDiscountPct}% jeftinije od procene: ${start.toLowerCase()}.`;
}

/** Vrednost vozila prema dugu: od kada prodaja pokriva sve što dugujete. */
export function VehicleDebtSection({
  debt,
  timeline,
}: {
  debt: VehicleDebt;
  timeline: WealthTimelinePoint[];
}) {
  const last = timeline[timeline.length - 1].month;
  const { coveredFromMonth, largestGap } = debt;
  const vehicleValues = timeline.map((point) => point.vehicleValue ?? 0);

  return (
    <ReportSection
      title="Ako prodate vozilo ranije"
      description="Dok dugujete više nego što vozilo vredi, prodajom ne možete da zatvorite dug."
    >
      <div>
        <p>
          <span className="block text-5xl leading-none font-extrabold tracking-tight">
            {describeStart(coveredFromMonth, last)}
          </span>
          <span className="mt-2 block text-lg font-semibold">
            {coveredFromMonth >= last
              ? "vozilo vredi više od duga, kada otplatite sve rate"
              : "prodajom vozila možete da vratite ceo dug"}
          </span>
        </p>
        <p className="mt-3 max-w-prose">{describeCautious(debt, last)}</p>
        {largestGap && (
          <p className="mt-1 max-w-prose">
            {largestGap.month === 0
              ? "Najviše nedostaje na početku"
              : `Najviše nedostaje u ${largestGap.month}. mesecu`}
            : {formatMoney(Math.round(largestGap.amount))} biste dodali iz svog
            novca.
          </p>
        )}
      </div>
      <TimeChart
        title="Vrednost vozila i preostali dug"
        series={[
          { label: "Vozilo", color: VEHICLE_COLOR, values: vehicleValues },
          {
            label: "Preostali dug",
            color: DEBT_COLOR,
            values: timeline.map((point) => point.remainingDebt),
          },
        ]}
        readout={(month) => {
          const value = vehicleValues[month];
          const owed = timeline[month].remainingDebt;
          return [
            { label: "Vozilo", color: VEHICLE_COLOR, value },
            { label: "Preostali dug", color: DEBT_COLOR, value: owed },
            {
              label: value < owed ? "Nedostaje" : "Ostaje vam posle prodaje",
              value: Math.abs(value - owed),
            },
          ];
        }}
      />
      <NoteList notes={NOTES} />
    </ReportSection>
  );
}
