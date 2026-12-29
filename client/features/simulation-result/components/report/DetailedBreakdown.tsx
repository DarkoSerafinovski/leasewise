import { ChevronDown } from "lucide-react";
import { formatMoney, formatPercent } from "@/lib/format";
import type { ReportData } from "./report-data";
import { NoteList } from "./ReportSection";

interface Group {
  title: string;
  rows: Array<[label: string, value: string]>;
}

function buildGroups({
  result,
  selfFunding,
  tco,
  investmentCosts,
}: ReportData): Group[] {
  const portfolioRows: Group["rows"] = [
    ["Uloženo na početku", formatMoney(result.initialPortfolioValue)],
    [
      investmentCosts ? "Zarada posle poreza i provizije" : "Zarada portfolija",
      formatMoney(result.portfolioProfit),
    ],
    [
      investmentCosts ? "Ostaje posle prodaje na kraju" : "Vrednost na kraju",
      formatMoney(result.finalPortfolioValue),
    ],
  ];
  if (selfFunding) {
    portfolioRows.push(
      ["Rate plaćene iz portfolija", formatMoney(result.totalFromInvestments)],
      [
        `Početna rezerva (${selfFunding.bufferMonths} mes.)`,
        formatMoney(selfFunding.bufferValue),
      ],
      [
        "Portfolio se iscrpljuje",
        selfFunding.depletedMonth === null
          ? "Ne"
          : `${selfFunding.depletedMonth}. mesec`,
      ],
    );
  }
  if (result.installmentsOpportunityCost !== undefined) {
    portfolioRows.push([
      "Izgubljeni prinos na novac iz džepa",
      formatMoney(result.installmentsOpportunityCost),
    ]);
  }

  const isRental = !!tco?.vehicleReturned;
  const groups: Group[] = [
    {
      title: isRental ? "Zakup" : "Finansiranje",
      rows: [
        ["Cena vozila", formatMoney(result.assetPrice)],
        ["Učešće", formatMoney(result.totalDownPayment)],
        ["Zbir svih rata", formatMoney(result.totalInstallmentsPaid)],
        ["Od toga kamata", formatMoney(result.totalInterest)],
        [
          isRental ? "Ukupno plaćeno lizing kući" : "Ukupno plaćeno banci",
          formatMoney(result.totalPaidToBank),
        ],
        ["Plaćeno iz svog džepa", formatMoney(result.totalOutOfPocket)],
        ["Trošak obrade", formatMoney(tco?.processingFee)],
        ["Neto korist pre troška obrade", formatMoney(result.netBenefit)],
      ],
    },
    { title: "Portfolio", rows: portfolioRows },
  ];

  if (tco) {
    groups.push({
      title: "Troškovi držanja",
      rows: [
        ["Osiguranje mesečno", formatMoney(tco.monthlyInsurance)],
        ["Održavanje mesečno", formatMoney(tco.monthlyMaintenance)],
        ["Ukupno za ceo period", formatMoney(tco.totalOperatingCosts)],
        [
          isRental ? "Vrednost vraćenog vozila" : "Vrednost vozila na kraju",
          tco.residualValue === null
            ? "-"
            : `${formatMoney(tco.residualValue)} (${formatPercent(tco.residualValuePct)})`,
        ],
      ],
    });
  }
  return groups;
}

export function DetailedBreakdown({ data }: { data: ReportData }) {
  const groups = buildGroups(data);

  return (
    <details className="group border-2 border-foreground">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 text-2xl font-extrabold tracking-tight sm:px-7 [&::-webkit-details-marker]:hidden">
        Detaljan obračun
        <ChevronDown
          className="h-6 w-6 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="space-y-6 px-5 pb-6 sm:px-7">
        <div
          className={`grid grid-cols-1 gap-x-10 gap-y-6 ${
            groups.length === 3 ? "lg:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="border-b-2 border-foreground pb-2 text-lg font-bold">
                {group.title}
              </h3>
              <dl>
                {group.rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-4 border-b border-border py-2"
                  >
                    <dt className="text-subtle">{label}</dt>
                    <dd className="shrink-0 text-right font-semibold">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <NoteList notes={data.tco?.notes ?? []} />
      </div>
    </details>
  );
}
