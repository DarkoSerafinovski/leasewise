import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import type { EarlyRepayment } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";
import { TimeChart } from "./TimeChart";

const money = (value: number) => formatMoney(Math.round(value));

function describeInvesting(advantage: number): string {
  const difference = Math.round(advantage);
  if (difference === 0) {
    return "Isto biste prošli i da taj novac uložite u ovaj portfolio, a rate plaćate dalje.";
  }
  const amount = money(Math.abs(difference));
  return difference > 0
    ? `To je bolje od ulaganja: da isti novac uložite u ovaj portfolio, a rate plaćate dalje, na kraju roka biste imali ${amount} manje.`
    : `Ulaganje bi donelo više: da isti novac uložite u ovaj portfolio, a rate plaćate dalje, na kraju roka biste imali ${amount} više, ako tržište ide po planu.`;
}

function getNotes({ isCompany, isVariable, freeAmount }: EarlyRepayment) {
  const notes = isCompany
    ? [
        "Naknadu za firme određuje ugovor. Računamo 3% preostalog duga, a najviše preostalu kamatu, kao u tarifniku jedne lizing kuće. Proverite svoj ugovor.",
      ]
    : [
        isVariable
          ? "Vaša kamata je promenljiva, a tada po zakonu nema naknade."
          : "Prikazana je najveća naknada koju zakon dozvoljava: 1% iznosa preko 1.200.000 dinara, a 0,5% u poslednjoj godini. Može da bude i manja.",
        ...(freeAmount === null || isVariable
          ? []
          : [
              `Možete i da vraćate deo po deo: do oko ${money(freeAmount)} u 12 meseci je bez naknade.`,
            ]),
        "Vraća vam se i deo troška obrade, za mesece koje ste preskočili.",
      ];
  if (isVariable) {
    notes.push("Ušteda važi ako kamata ostane ista kao danas.");
  }
  return notes;
}

function Refinancing({
  repayment: { refinancing, exampleMonth, points },
}: {
  repayment: EarlyRepayment;
}) {
  const { breakEvenRatePct, variants, newLoanFee } = refinancing;
  const monthsLeft = points.length - 1 - exampleMonth;

  return (
    <div>
      <h3 className="text-2xl font-extrabold tracking-tight">
        Ako nađete povoljniji kredit
      </h3>
      <p className="mt-1 max-w-prose text-lg text-subtle">
        {breakEvenRatePct === null
          ? "Refinansiranje se ovde ne isplati, jer su naknada i obrada veće od kamate koja je ostala."
          : `Refinansiranje posle ${formatMonths(exampleMonth)} se isplati uz kamatu do ${formatPercent(breakEvenRatePct)}. Uračunati su naknada i obrada novog kredita od ${money(newLoanFee)}.`}
      </p>
      {breakEvenRatePct !== null && variants.length > 0 && (
        <ul className="mt-4">
          {variants.map(({ annualRatePct, monthlyPayment, saving }) => (
            <li
              key={annualRatePct}
              className="grid gap-x-8 gap-y-2 border-t border-border py-4 sm:grid-cols-[11rem_1fr]"
            >
              <h4 className="text-2xl font-extrabold tracking-tight">
                {formatPercent(annualRatePct)}
              </h4>
              <dl className="grid grid-cols-2 gap-x-6">
                <div>
                  <dt className="text-subtle">Nova rata</dt>
                  <dd className="text-lg font-bold">{money(monthlyPayment)}</dd>
                </div>
                <div>
                  <dt className="text-subtle">
                    {saving < 0 ? "Gubite" : "Uštedite"}
                  </dt>
                  <dd className="text-lg font-bold">
                    {money(Math.abs(saving))}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 max-w-prose text-sm text-muted-foreground">
        Novi kredit traje koliko je ostalo, {formatMonths(monthsLeft)}. Uz duži
        rok rata je manja, ali ukupno platite više kamate.
      </p>
    </div>
  );
}

/** Šta se dobija kada se ceo dug vrati pre roka, i kada se isplati nov kredit. */
export function EarlyRepaymentSection({
  repayment,
}: {
  repayment: EarlyRepayment;
}) {
  const { points, exampleMonth, advantageVsInvesting } = repayment;
  const example = points[exampleMonth];

  return (
    <ReportSection
      title="Ako vratite dug pre roka"
      description="Kamatu za preostale mesece tada ne plaćate, ali davalac može da naplati naknadu."
    >
      <div>
        <p>
          <span className="block text-5xl leading-none font-extrabold tracking-tight">
            {money(example.saving)}
          </span>
          <span className="mt-2 block text-lg font-semibold">
            uštedite ako ceo dug vratite posle {formatMonths(exampleMonth)}
          </span>
        </p>
        <p className="mt-3 max-w-prose">
          {describeInvesting(advantageVsInvesting)}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-x-10 gap-y-4 sm:grid-cols-4">
          <Stat label="Uplaćujete" value={money(example.payNow)} />
          <Stat
            label="Kamata koju ne plaćate"
            value={money(example.interestLeft)}
          />
          <Stat label="Naknada" value={money(example.fee)} />
          <Stat label="Vraćena obrada" value={money(example.feeRefund)} />
        </dl>
      </div>
      <TimeChart
        title="Ušteda prema mesecu u kom vratite dug"
        initialMonth={exampleMonth}
        series={[
          {
            label: "Ušteda",
            color: "var(--primary)",
            values: points.map((point) => point.saving),
          },
        ]}
        readout={(month) => [
          {
            label: "Ušteda",
            color: "var(--primary)",
            value: points[month].saving,
          },
          { label: "Uplaćujete", value: points[month].payNow },
          { label: "Naknada", value: points[month].fee },
        ]}
      />
      <Refinancing repayment={repayment} />
      <NoteList notes={getNotes(repayment)} />
    </ReportSection>
  );
}
