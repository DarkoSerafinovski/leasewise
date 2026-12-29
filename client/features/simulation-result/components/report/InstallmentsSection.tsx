import { formatMoney } from "@/lib/format";
import type { WealthTimelinePoint } from "../../types/SimulationInsights";
import { getOwnPayment, type ReportData } from "./report-data";
import { ReportSection } from "./ReportSection";
import { TimeChart } from "./TimeChart";

const RESERVE_COLOR = "var(--chart-2)";

/** Self-funding: koliko rata plaća uloženi novac i kako se on troši. */
export function InstallmentsSection({
  data,
  timeline,
}: {
  data: ReportData;
  timeline: WealthTimelinePoint[];
}) {
  const own = getOwnPayment(data);
  const lastMonth = timeline.length - 1;

  return (
    <ReportSection
      title="Ko plaća rate"
      description="Rate se plaćaju iz rezerve, a ona se dopunjuje prodajom dela ulaganja."
    >
      <p>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {formatMoney(Math.round(own.monthly))}
        </span>
        <span className="mt-2 block text-lg font-semibold">
          {own.fromMonth === null
            ? `mesečno ${own.source}, ako tržište ide po planu`
            : `mesečno ${own.source}, u proseku od ${own.fromMonth}. do ${lastMonth}. meseca. Do tada rate plaća uloženi novac.`}
        </span>
      </p>
      <TimeChart
        title="Novac iz kog se plaćaju rate"
        series={[
          {
            label: "Rezerva",
            color: RESERVE_COLOR,
            values: timeline.map((point) => point.financedMoney),
            isArea: true,
          },
          {
            label: "Uloženo",
            color: "var(--primary)",
            values: timeline.map((point) => point.saleValue),
            isArea: true,
          },
        ]}
        readout={(month) => [
          {
            label: "Uloženo",
            color: "var(--primary)",
            value: timeline[month].saleValue,
          },
          {
            label: "Rezerva",
            color: RESERVE_COLOR,
            value: timeline[month].cashReserve,
          },
          {
            label: "Do sada plaćeno rata",
            value: timeline[month].installmentsPaid,
          },
        ]}
      />
    </ReportSection>
  );
}
