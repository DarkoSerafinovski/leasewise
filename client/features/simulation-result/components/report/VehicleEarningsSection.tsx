import { formatMoney, formatPercent } from "@/lib/format";
import type { VehicleEarnings } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";
import styles from "./report.module.css";

type OwnEarnings = NonNullable<VehicleEarnings["own"]>;

const money = (value: number) => formatMoney(Math.round(value));

const formatDifference = (value: number) =>
  value >= 0 ? `ostaje ${money(value)}` : `doplaćujete ${money(-value)}`;

function getSummary(own: OwnEarnings, isRental: boolean): string {
  if (own.monthlyDifference < 0) {
    return `Vozilo ne pokriva svoje troškove: firma svakog meseca doplaćuje ${money(-own.monthlyDifference)}.`;
  }
  const upfront =
    own.paybackMonth === null
      ? isRental
        ? "Učešće se iz te zarade ne vrati do kraja roka."
        : "Učešće se iz te zarade ne vrati do kraja roka, ali vam ostaje vozilo."
      : own.paybackMonth === 0
        ? ""
        : `Učešće i obrada se vrate za ${own.paybackMonth}. mesec.`;
  return `Vozilo samo sebe plaća, i mesečno ostaje ${money(own.monthlyDifference)}. ${upfront}${isRental ? " Vozilo na kraju vraćate." : ""}`;
}

function CoverageMeter({ earnings, own }: MeterProps) {
  const required = earnings.requiredMonthlyIncome;
  const highest = Math.max(required, own.monthlyIncome) * 1.1;
  return (
    <div className={`my-4 ${styles.meter}`} aria-hidden="true">
      <div
        className={styles.fill}
        data-over={own.monthlyIncome < required}
        style={{ width: `${(own.monthlyIncome / highest) * 100}%` }}
      />
      <span
        className={styles.limit}
        style={{ left: `${(required / highest) * 100}%` }}
      />
    </div>
  );
}

interface MeterProps {
  earnings: VehicleEarnings;
  own: OwnEarnings;
}

/** Taksi, dostava, iznajmljivanje: da li zarada vozila pokriva ratu. */
export function VehicleEarningsSection({
  earnings,
  isRental,
}: {
  earnings: VehicleEarnings;
  isRental: boolean;
}) {
  const { own, monthlyPayment, servicesPerMonth } = earnings;
  const { requiredMonthlyIncome, breakEvenMonthlyIncome } = earnings;
  return (
    <ReportSection
      title="Ako vozilo zarađuje"
      description="Za taksi, dostavu ili iznajmljivanje: koliko vozilo mora da donese da samo sebe plati."
    >
      <div>
        <p>
          <span className="block text-5xl leading-none font-extrabold tracking-tight">
            {own
              ? formatPercent(Math.round(own.coveragePct))
              : money(requiredMonthlyIncome)}
          </span>
          <span className="mt-2 block text-lg font-semibold">
            {own
              ? "rate pokriva zarada vozila, posle servisa i osiguranja"
              : "mesečno, posle goriva i plate vozača, pokriva ratu, servise i osiguranje"}
          </span>
        </p>
        {own && (
          <>
            <CoverageMeter earnings={earnings} own={own} />
            <p className="max-w-prose">
              {getSummary(own, isRental)} Traka je zarada vozila, a crta ono što
              mora da pokrije.
            </p>
          </>
        )}
      </div>
      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {own && (
          <Stat
            label="Potrebno svakog meseca"
            value={money(requiredMonthlyIncome)}
            hint={`Rata ${money(monthlyPayment)}, servisi i osiguranje ${money(servicesPerMonth)}`}
          />
        )}
        {breakEvenMonthlyIncome !== null && (
          <Stat
            label="Da na kraju ne izgubite"
            value={`${money(breakEvenMonthlyIncome)} mesečno`}
            hint={
              isRental
                ? "Uračunato je i učešće, a vozilo se vraća."
                : "Uračunati su i učešće i vrednost vozila na kraju."
            }
          />
        )}
        {own && (
          <Stat
            label="U slabijem mesecu, uz 20% manje"
            value={formatDifference(own.slowMonthlyDifference)}
          />
        )}
        {own && own.totalResult !== null && (
          <Stat
            label="Za ceo rok"
            value={
              own.totalResult >= 0
                ? `dobitak ${money(own.totalResult)}`
                : `gubitak ${money(-own.totalResult)}`
            }
            hint={
              isRental
                ? "Zarada minus svi troškovi"
                : "Zarada i vrednost vozila, minus svi troškovi"
            }
          />
        )}
      </dl>
      <NoteList
        notes={[
          "Vozilo koje radi pređe više kilometara, pa brže gubi na vrednosti i češće ide na servis nego u ovom računu.",
          "Osiguranje za taksi ili iznajmljivanje obično je skuplje. Proverite i ograničenja u ugovoru za takvu upotrebu.",
          "Iznosi su pre poreza na dobit.",
        ]}
      />
    </ReportSection>
  );
}
