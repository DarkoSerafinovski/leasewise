import Link from "next/link";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import type {
  PlanVariant,
  Recommendations,
} from "../../types/SimulationInsights";
import type { ReportData, SimulatedTerms } from "./report-data";
import { NoteList, ReportSection, Stat } from "./ReportSection";
import styles from "./report.module.css";

const TITLE = "Šta bi bilo da promenite uslove";

const money = (value: number) => formatMoney(Math.round(value));

function describeDifference(value: number): string {
  const difference = Math.round(value);
  if (difference === 0) return "isto";
  return `${money(Math.abs(difference))} ${difference > 0 ? "više" : "manje"}`;
}

/** Potreban i očekivani prinos na istoj skali. */
function RequiredReturn({
  requiredReturn,
  expectedReturnPct,
  isSelfFunding,
}: Pick<Recommendations, "requiredReturn" | "expectedReturnPct"> & {
  isSelfFunding: boolean;
}) {
  const { beatCashPct, payInstallmentsPct } = requiredReturn;
  const highest = Math.max(
    expectedReturnPct,
    beatCashPct ?? 0,
    payInstallmentsPct ?? 0,
    1,
  );
  const toPosition = (value: number) =>
    `${Math.max((value / (highest * 1.1)) * 100, 0)}%`;
  const formatRequired = (value: number | null) =>
    value === null
      ? "nije dostižan"
      : value === 0
        ? "nije potreban"
        : formatPercent(value);

  return (
    <div>
      <h3 className="text-2xl font-extrabold tracking-tight">
        Koliki prinos vam treba
      </h3>
      <div className={`mt-5 ${styles.meter}`} aria-hidden="true">
        <div
          className={styles.fill}
          style={{ width: toPosition(expectedReturnPct) }}
        />
        {[beatCashPct, payInstallmentsPct].map(
          (value, index) =>
            value !== null && (
              <div
                key={index}
                className={styles.limit}
                style={{ left: toPosition(value) }}
              />
            ),
        )}
      </div>
      <dl className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-3">
        <Stat
          label="Da prođete kao uz keš"
          value={formatRequired(beatCashPct)}
        />
        {isSelfFunding && (
          <Stat
            label="Da portfolio plati sve rate"
            value={formatRequired(payInstallmentsPct)}
          />
        )}
        <Stat
          label="Očekujemo od portfolija"
          value={formatPercent(expectedReturnPct)}
          hint="obojeni deo trake"
        />
      </dl>
    </div>
  );
}

function RemediesList({
  remedies,
}: {
  remedies: NonNullable<Recommendations["remedies"]>;
}) {
  const { extraCapital, monthlyContribution, maxAnnualRatePct } = remedies;
  const options = [
    monthlyContribution !== null && {
      value: money(monthlyContribution),
      text: "mesečno dodajte za ratu, a ostatak plaća portfolio",
    },
    extraCapital !== null && {
      value: money(extraCapital),
      text: "uložite dodatno na početku; što se ne potroši, ostaje vaše",
    },
    maxAnnualRatePct !== null && {
      value: formatPercent(maxAnnualRatePct),
      text: "je najviša kamata uz koju ne morate ništa da dodate",
    },
  ].filter((option) => option !== false);

  return (
    <div className="border-2 border-warning p-5 sm:p-7">
      <h3 className="text-2xl font-extrabold tracking-tight">
        Kako da plan bude sigurniji
      </h3>
      <p className="mt-1 max-w-prose text-lg">
        Portfolio sada sam plaća sve rate u{" "}
        {Math.round(remedies.currentSuccessPct)} od 100 slučajeva.{" "}
        {options.length > 0
          ? `Za ${remedies.targetSuccessPct} od 100 dovoljno je jedno od ovoga:`
          : `Nijedna pojedinačna izmena ne daje ${remedies.targetSuccessPct} od 100. Izaberite povoljniju ponudu ili rate plaćajte sami.`}
      </p>
      {options.length > 0 && (
        <ul className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-3">
          {options.map(({ value, text }) => (
            <li key={text}>
              <strong className="block text-4xl leading-none font-extrabold tracking-tight">
                {value}
              </strong>
              <span className="mt-2 block">{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function VariantList({
  title,
  description,
  variants,
  getLabel,
  cautiousReturnPct,
  terms,
}: {
  title: string;
  description: string;
  variants: PlanVariant[];
  getLabel: (variant: PlanVariant) => string;
  cautiousReturnPct: number;
  terms?: SimulatedTerms;
}) {
  return (
    <div>
      <h3 className="text-2xl font-extrabold tracking-tight">{title}</h3>
      <p className="mt-1 max-w-prose text-lg text-subtle">{description}</p>
      <ul className="mt-4">
        {variants.map((variant) => {
          const { successProbabilityPct: success } = variant;
          const facts = [
            ["Rata", money(variant.monthlyPayment)],
            ["Ulažete", money(variant.invested)],
            ["Prema kešu", describeDifference(variant.advantageVsCash)],
            [
              `Uz prinos ${formatPercent(cautiousReturnPct)}`,
              describeDifference(variant.cautiousAdvantageVsCash),
            ],
            ...(success === null
              ? []
              : [["Portfolio izdrži", `${Math.round(success)} od 100`]]),
          ];
          return (
            <li
              key={`${variant.downPaymentPct}-${variant.months}`}
              className={`grid gap-x-8 gap-y-2 border-t border-border py-4 lg:grid-cols-[11rem_1fr] ${variant.isChosen ? styles.chosen : ""}`}
            >
              <div>
                <h4 className="text-2xl font-extrabold tracking-tight">
                  {getLabel(variant)}
                </h4>
                {variant.isChosen ? (
                  <strong>vaš izbor</strong>
                ) : (
                  terms && (
                    <Link
                      href={`/dashboard/portfolios?assetId=${terms.assetId}&financeId=${terms.productId}&${toTermsQuery(variantTerms(variant))}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      Izračunajte
                      <span className="sr-only"> za {getLabel(variant)}</span>
                    </Link>
                  )
                )}
              </div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-5">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-subtle">{label}</dt>
                    <dd className="text-lg font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const variantTerms = ({ downPaymentPct, months }: PlanVariant) => ({
  downPaymentPct,
  tenureMonths: months,
});

export function RecommendationsSection({
  data,
  recommendations,
}: {
  data: ReportData;
  recommendations: Recommendations;
}) {
  const { terms: byTerm, downPayments, remedies } = recommendations;
  const { cautiousReturnPct, expectedReturnPct } = recommendations;
  const isSelfFunding = data.scenario === "self_funding";
  const isRental = data.tco?.vehicleReturned === true;
  const shared = { cautiousReturnPct, terms: data.terms };
  const notes = [
    "Potreban prinos važi kada je isti svake godine. Tržište se menja iz meseca u mesec, pa plan nije siguran ni kada očekujemo više od toga.",
    `„Prema kešu“ je uz očekivani prinos od ${formatPercent(expectedReturnPct)}, a kolona pored njega uz upola manji. Ako se te dve kolone mnogo razlikuju, ishod najviše zavisi od tržišta.`,
  ];
  if (remedies && !isRental) {
    notes.push(
      "Veće učešće ne čini self-funding sigurnijim, jer se rata i uloženi novac smanjuju u istoj meri.",
    );
  }

  return (
    <ReportSection
      title={TITLE}
      description="Isto vozilo, ista ponuda i isti portfolio, uz drugačije učešće ili rok."
    >
      <RequiredReturn
        requiredReturn={recommendations.requiredReturn}
        expectedReturnPct={expectedReturnPct}
        isSelfFunding={isSelfFunding}
      />
      {remedies && <RemediesList remedies={remedies} />}
      {byTerm.variants.length > 1 && (
        <VariantList
          {...shared}
          title="Drugi rok"
          description={
            byTerm.comparedAtMonth === null
              ? "Svaki rok je upoređen sa kešom na svom kraju, jer posle kraćeg zakupa vozilo više nemate."
              : `Svi rokovi su upoređeni istog dana, posle ${formatMonths(byTerm.comparedAtMonth)}. Kod kraćih novac posle poslednje rate ostaje uložen.`
          }
          variants={byTerm.variants}
          getLabel={({ months }) => formatMonths(months)}
        />
      )}
      {downPayments.length > 1 && (
        <VariantList
          {...shared}
          title="Drugo učešće"
          description="Manje učešće ostavlja više novca uloženog, pa uvećava i dobitak i gubitak."
          variants={downPayments}
          getLabel={({ downPaymentPct }) => formatPercent(downPaymentPct)}
        />
      )}
      <NoteList notes={notes} />
    </ReportSection>
  );
}

/** Drži mesto dok preporuke svežeg rezultata ne stignu. */
export function RecommendationsLoading() {
  return (
    <ReportSection title={TITLE}>
      <div
        className="h-96 animate-pulse bg-muted"
        role="status"
        aria-label="Računamo druge uslove"
      />
    </ReportSection>
  );
}
