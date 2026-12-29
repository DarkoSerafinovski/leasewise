import { formatMoney, formatPercent } from "@/lib/format";
import type { InvestmentCosts } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";

const money = (value: number) => formatMoney(Math.round(value));

function getSummary({ grossProfit, tax, fees, netProfit }: InvestmentCosts) {
  if (grossProfit <= 0) {
    return "Ulaganje nije donelo zaradu, pa nema poreza na nju.";
  }
  const costs = money(tax + fees);
  return netProfit > 0
    ? `Ulaganje zaradi ${money(grossProfit)}, a porez i provizija odnesu ${costs}.`
    : `Ulaganje zaradi ${money(grossProfit)}, ali porez i provizija odnesu više od toga, ${costs}.`;
}

/** Koliko od zarade na ulaganju ostane posle poreza i provizije. */
export function InvestmentSection({ costs }: { costs: InvestmentCosts }) {
  return (
    <ReportSection
      title="Koliko donese ulaganje"
      description={getSummary(costs)}
    >
      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Zarada pre troškova" value={money(costs.grossProfit)} />
        <Stat
          label="Porez na zaradu"
          value={money(costs.tax)}
          hint={`${formatPercent(costs.taxPct)} zarade, pri prodaji`}
        />
        <Stat
          label="Provizija"
          value={money(costs.fees)}
          hint={`${formatPercent(costs.transactionFeePct)} na kupovinu i na prodaju`}
        />
        <Stat label="Ostaje vam zarada" value={money(costs.netProfit)} />
      </dl>
      <NoteList
        notes={[
          "Isti porez i provizija računaju se i za novac koji bi kupac za keš ulagao.",
          "Poreski izuzeci, na primer za pojedine državne obveznice, nisu uračunati.",
        ]}
      />
    </ReportSection>
  );
}
