import { formatMoney, formatPercent } from "@/lib/format";
import type { CashPrice, FinancingWay } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";
import styles from "./report.module.css";

const WAY_NAMES: Partial<Record<FinancingWay, string>> = {
  loan: "kredit",
  financial_lease: "finansijski lizing",
};

const money = (value: number) => formatMoney(Math.round(value));

const describeReturn = (pct: number) =>
  pct === 0
    ? "Ulaganje ne donese ništa"
    : `Ulaganje donese ${formatPercent(pct)} godišnje`;

/** Šta košta sigurnost kupovine za keš, za kupca koji ne želi dug. */
export function CashPriceSection({
  price,
  isCompany,
}: {
  price: CashPrice;
  isCompany: boolean;
}) {
  const { freedMoney, financingCost, outcomes, breakEvenReturnPct } = price;
  const way = WAY_NAMES[price.way] ?? "finansiranje";
  const [expected] = outcomes;
  const difference = Math.round(expected.advantageVsCash);
  const bars = [
    {
      label: "Zaradi novac koji ne date odmah",
      value: expected.extraEarnings,
      isEarning: true,
    },
    {
      label: "Koštaju kamata i obrada",
      value: financingCost,
      isEarning: false,
    },
  ];
  const highest = Math.max(...bars.map(({ value }) => value), 1);

  const notes = [
    `Poredi se ${way} iz poređenja iznad, jer i tada vozilo ostaje vaše.`,
    "Zarada je posle poreza i provizije, i umanjena je za ono što bi kupac za keš zaradio ulažući iznos rate.",
    "Kamata je siguran trošak, a zarada na ulaganju nije sigurna.",
  ];
  if (isCompany) notes.push("Razlika u porezu za firme ovde nije uračunata.");

  return (
    <ReportSection
      title="Koliko vas košta sigurnost keša"
      description="Uz keš nemate ratu, dug ni brigu oko tržišta. Ovo je cena tog mira."
    >
      <p>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {difference === 0 ? "Ništa" : money(Math.abs(difference))}
        </span>
        <span className="mt-2 block max-w-prose text-lg font-semibold">
          {difference > 0
            ? `manje imate na kraju ako platite keš umesto da uzmete ${way}`
            : difference < 0
              ? `više imate na kraju ako platite keš: ovde vas sigurnost ne košta, nego štedi`
              : `ishod je isti kao uz ${way}`}
        </span>
      </p>
      <ul className="space-y-5">
        {bars.map(({ label, value, isEarning }) => (
          <li key={label}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span>{label}</span>
              <strong className="text-2xl font-extrabold tracking-tight">
                {money(value)}
              </strong>
            </div>
            <div
              aria-hidden="true"
              className={`mt-1.5 ${styles.bar}`}
              data-best={isEarning}
              style={{ width: `${(Math.max(value, 0) / highest) * 100}%` }}
            />
          </li>
        ))}
      </ul>
      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
        <Stat
          label="Uz keš odmah odlazi više za"
          value={money(freedMoney)}
          hint="Taj novac je u vozilu, pa ga nemate ako zatreba."
        />
        <Stat
          label="Keš je bolji dok ulaganje donosi manje od"
          value={
            breakEvenReturnPct === null
              ? "uvek je bolji"
              : `${formatPercent(breakEvenReturnPct)} godišnje`
          }
        />
      </dl>
      {outcomes.length > 1 && (
        <div>
          <h3 className="text-2xl font-extrabold tracking-tight">
            Ako tržište podbaci
          </h3>
          <dl className="mt-4 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {outcomes.slice(1).map(({ annualReturnPct, advantageVsCash }) => (
              <Stat
                key={annualReturnPct}
                label={describeReturn(annualReturnPct)}
                value={
                  advantageVsCash > 0
                    ? `keš košta ${money(advantageVsCash)}`
                    : `keš štedi ${money(-advantageVsCash)}`
                }
              />
            ))}
          </dl>
        </div>
      )}
      <NoteList notes={notes} />
    </ReportSection>
  );
}
