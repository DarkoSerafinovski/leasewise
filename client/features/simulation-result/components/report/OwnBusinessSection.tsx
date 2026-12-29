import { formatMoney, formatPercent } from "@/lib/format";
import type { OwnBusinessCase } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";

const formatOutcome = (value: number) => {
  const rounded = Math.round(value);
  if (rounded === 0) return "isto kao keš";
  return rounded > 0
    ? `${formatMoney(rounded)} bolje`
    : `${formatMoney(-rounded)} lošije`;
};

const NOTES = [
  "Primer: ako je 10.000 € uloženo u robu ili opremu za godinu dana donelo 1.200 € zarade pre poreza, to je 12%.",
  "Računamo da se rate plaćaju iz prihoda firme, a da bi firma uz keš iznos rate svakog meseca ulagala u posao.",
  "Porez na dobit je uračunat i na zaradu posla i na trošak finansiranja. Paušalci porez plaćaju drugačije, pa za njih ovo nije tačno.",
  "Zarada posla nije sigurna, a novac uložen u robu ili opremu teže je brzo vratiti nego iz portfolija.",
];

/** Firma: vozilo za keš, ili finansiranje pa novac u sopstveni posao. */
export function OwnBusinessSection({
  business,
}: {
  business: OwnBusinessCase;
}) {
  const { freedMoney, breakEvenReturnPct, outcomes, own } = business;
  return (
    <ReportSection
      title="Ako novac uložite u svoj posao"
      description={`Uz finansiranje firmi ostaje ${formatMoney(Math.round(freedMoney))} za robu, opremu ili širenje.`}
    >
      <p>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {breakEvenReturnPct === null
            ? "Ne isplati se"
            : `Preko ${formatPercent(breakEvenReturnPct)}`}
        </span>
        <span className="mt-2 block max-w-prose text-lg font-semibold">
          {breakEvenReturnPct === null
            ? "kupovina za keš je bolja uz svaku realnu zaradu posla"
            : "godišnje, pre poreza, treba da donese uloženi novac da bi finansiranje bilo bolje od keša"}
        </span>
      </p>
      {own && (
        <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
          <Stat
            label={`Vaš posao donosi ${formatPercent(own.annualReturnPct)}`}
            value={formatOutcome(own.advantageVsCash)}
            hint="u odnosu na kupovinu za keš, za ceo rok"
          />
          <Stat
            label="Ako donese upola manje"
            value={formatOutcome(own.cautiousAdvantageVsCash)}
          />
        </dl>
      )}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">
          Koliko posao donosi godišnje
        </h3>
        <dl className="mt-4 grid grid-cols-2 gap-x-10 gap-y-4 lg:grid-cols-4">
          {outcomes.map(({ annualReturnPct, advantageVsCash }) => (
            <Stat
              key={annualReturnPct}
              label={formatPercent(annualReturnPct)}
              value={formatOutcome(advantageVsCash)}
            />
          ))}
        </dl>
      </div>
      <NoteList notes={NOTES} />
    </ReportSection>
  );
}
