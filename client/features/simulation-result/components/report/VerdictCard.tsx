import { AlertTriangle } from "lucide-react";
import { Car, type CarBody } from "@/components/public/Car";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { formatMoney, formatPercent } from "@/lib/format";
import {
  getCashAdvantage,
  getOwnPayment,
  type OwnPayment,
  type ReportData,
} from "./report-data";
import { Stat } from "./ReportSection";
import styles from "./report.module.css";

/** Ispod ove verovatnoće samoodrživost se ne predstavlja kao siguran ishod. */
const SAFE_SUCCESS_PCT = 80;

const formatRounded = (value: number) => formatMoney(Math.round(value));

function getConcerns({
  tco,
  suitability,
  selfFunding,
  riskAnalysis,
}: ReportData): string[] {
  const concerns: string[] = [];
  if (suitability?.status === "not_recommended") {
    concerns.push("Prema vašim podacima ovo finansiranje nije preporučljivo.");
  }
  if (selfFunding && !selfFunding.isFullySelfSustained) {
    concerns.push(
      selfFunding.depletedMonth !== null
        ? `Portfolio se iscrpljuje u ${selfFunding.depletedMonth}. mesecu, pa deo rata plaćate iz svog džepa.`
        : "Portfolio ne pokriva sve rate, pa deo plaćate iz svog džepa.",
    );
  }
  const monteCarlo = riskAnalysis?.monteCarlo;
  if (
    monteCarlo &&
    monteCarlo.mode !== "deterministic" &&
    monteCarlo.successProbabilityPct < SAFE_SUCCESS_PCT
  ) {
    concerns.push(
      `Verovatnoća da portfolio pokrije sve rate je samo ${formatPercent(monteCarlo.successProbabilityPct)}.`,
    );
  }
  if (!tco) {
    // Starije simulacije: bez troška obrade i rizika nema sigurnog zaključka.
    concerns.push("Trošak obrade i rizik nisu uračunati.");
  }
  return concerns;
}

function getOutcome(advantage: number, hasConcerns: boolean): string {
  if (advantage < 0) return "skuplje od kupovine za keš";
  return hasConcerns
    ? "povoljnije od kupovine za keš, ali uz rizik"
    : "povoljnije od kupovine za keš";
}

function describeOwnPayment(own: OwnPayment): string {
  const amount = formatRounded(own.monthly);
  return own.fromMonth === null
    ? `Od toga ${amount} ${own.source}`
    : `Od ${own.fromMonth}. meseca oko ${amount} ${own.source}`;
}

export function VerdictCard({
  data,
  carBody,
}: {
  data: ReportData;
  carBody?: CarBody;
}) {
  const { result, tco } = data;
  const advantage = getCashAdvantage(data);
  const concerns = getConcerns(data);
  const isEqual = Math.abs(advantage) < 0.01;

  return (
    <section className={`band ${styles.verdict}`}>
      <div className={styles.lead}>
        <h2>
          {!isEqual && (
            <span className={`block ${styles.figure}`}>
              <AnimatedNumber
                value={Math.abs(advantage)}
                format={formatRounded}
              />
            </span>
          )}
          <span className="mt-3 block max-w-[24ch] text-2xl leading-tight font-extrabold text-balance sm:text-3xl">
            {isEqual
              ? "Isti ishod kao kupovina za keš"
              : getOutcome(advantage, concerns.length > 0)}
          </span>
        </h2>
        {tco?.vehicleReturned && (
          <p className="mt-4 text-lg">
            Ovo je zakup: vozilo na kraju vraćate lizing kući.
          </p>
        )}
        {concerns.length > 0 && (
          <ul className="mt-5 space-y-2">
            {concerns.map((concern) => (
              <li key={concern} className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-band-mark"
                  aria-hidden
                />
                {concern}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.road}>
        <Car body={carBody} viewBox="0 -60 1000 400" />
      </div>

      <dl className={styles.facts}>
        <Stat
          label="Mesečna rata"
          value={formatMoney(result.monthlyPayment)}
          hint={tco ? describeOwnPayment(getOwnPayment(data)) : undefined}
        />
        <Stat label="Učešće" value={formatMoney(result.totalDownPayment)} />
        <Stat
          label={
            tco?.vehicleReturned
              ? "Ukupno plaćeno lizing kući"
              : "Ukupno plaćeno banci"
          }
          value={formatMoney(result.totalPaidToBank)}
          hint="Učešće i sve rate"
        />
      </dl>
    </section>
  );
}
