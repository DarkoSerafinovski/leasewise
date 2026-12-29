import { formatMoney, formatPercent } from "@/lib/format";
import type { SimulationTaxShield } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";

type TaxFigures = Extract<SimulationTaxShield, { applicable: true }>;

const money = (value: number) => formatMoney(Math.round(value));

function getSummary(difference: number): string {
  if (Math.round(difference) === 0) {
    return "Porez je isti kao pri kupovini za keš.";
  }
  return difference > 0
    ? `Uz finansiranje firma plaća ${money(difference)} manje poreza nego pri kupovini za keš.`
    : `Uz finansiranje firma plaća ${money(-difference)} više poreza nego pri kupovini za keš.`;
}

function getNotes(tax: TaxFigures): string[] {
  return [
    tax.vatDeductiblePct === 0
      ? "Za ovu ponudu se računa bez odbitka PDV-a, jer ga za putničke automobile uglavnom nema."
      : tax.isVatPayer
        ? `Računa se odbitak ${formatPercent(tax.vatDeductiblePct)} PDV-a.`
        : "Firma nije u sistemu PDV-a, pa se PDV ne odbija.",
    `Ušteda važi samo ako firma ima dobit na koju plaća porez od ${formatPercent(tax.corporateTaxRatePct)}.`,
    "Ova razlika nije uračunata u zaključak i poređenje troškova iznad.",
    "Obračun je pojednostavljen. Pre odluke ga proverite sa poreskim savetnikom.",
  ];
}

function SavingsTable({ tax }: { tax: TaxFigures }) {
  const rows: Array<[label: string, cash: number, financed: number]> = [
    ["Porez na dobit", tax.cash.incomeTax, tax.financed.incomeTax],
    ["PDV", tax.cash.vat, tax.financed.vat],
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-foreground align-bottom">
            <th scope="col" className="py-2 pr-3 text-left">
              Ušteda poreza za ceo rok
            </th>
            <th scope="col" className="py-2 pl-4 text-right">
              Kupovina za keš
            </th>
            <th scope="col" className="py-2 pl-4 text-right">
              Uz finansiranje
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, cash, financed]) => (
            <tr key={label} className="border-b border-border">
              <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                {label}
              </th>
              <td className="py-2.5 pl-4 text-right font-semibold">
                {money(cash)}
              </td>
              <td className="py-2.5 pl-4 text-right font-semibold">
                {money(financed)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-extrabold">
            <th scope="row" className="py-3 pr-3 text-left">
              Ukupno
            </th>
            <td className="py-3 pl-4 text-right">{money(tax.cash.total)}</td>
            <td className="py-3 pl-4 text-right">
              {money(tax.financed.total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function TaxShieldCard({
  taxShield: tax,
}: {
  taxShield: SimulationTaxShield;
}) {
  if (!tax.applicable) {
    return <ReportSection title="Poreska ušteda" description={tax.reason} />;
  }

  return (
    <ReportSection
      title="Poreska ušteda"
      description={
        tax.vehicleValueIncluded
          ? `${getSummary(tax.savingsVsCash)} Pad vrednosti vozila umanjuje porez u oba slučaja, pa razliku prave kamata i trošak obrade.`
          : getSummary(tax.savingsVsCash)
      }
    >
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4">
        <Stat label="Razlika prema kešu" value={money(tax.savingsVsCash)} />
        <Stat
          label="Kamata i obrada posle poreza"
          value={money(tax.financingCostAfterTax)}
          hint={`Pre poreza ${money(tax.financingCost)}`}
        />
        <Stat
          label="Godišnja kamata posle poreza"
          value={formatPercent(tax.afterTaxRatePct)}
          hint={`Ugovorna kamata ${formatPercent(tax.annualRatePct)}`}
        />
      </dl>
      {tax.vehicleValueIncluded && <SavingsTable tax={tax} />}
      <NoteList notes={getNotes(tax)} />
    </ReportSection>
  );
}
