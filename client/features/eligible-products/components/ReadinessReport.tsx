import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatMoney, formatNumber } from "@/lib/format";
import type {
  OfferTerms,
  Readiness,
  ReadinessAdvice,
  ReadinessGrade,
} from "../types/product";
import styles from "./readiness.module.css";

const GRADES: ReadinessGrade[] = ["A", "B", "C", "D"];

const SUMMARY: Record<ReadinessGrade, { title: string; text: string }> = {
  A: {
    title: "Spremni ste",
    text: "Sa ovim uslovima zahtev stoji odlično.",
  },
  B: {
    title: "Dobro stojite",
    text: "Ima još malo prostora da zahtev bude sigurniji.",
  },
  C: {
    title: "Još malo posla",
    text: "Popravite najslabije stavke pre nego što podnesete zahtev.",
  },
  D: {
    title: "Bolje sačekajte",
    text: "Sa ovim uslovima zahtev je rizičan za vas i teško prolazi.",
  },
};

export const READINESS_TITLE = "Koliko ste spremni za zahtev";

function describeOutcome(
  advice: ReadinessAdvice,
  overall: ReadinessGrade,
): string | null {
  if (!advice.itemGrade || !advice.overall) return null;
  return advice.overall === overall
    ? `Ova stavka postaje ${advice.itemGrade}, a ukupna ocena ostaje ${overall}.`
    : `Ova stavka postaje ${advice.itemGrade}, a ukupna ocena ${advice.overall}.`;
}

/** Ocena, stavke i saveti; naslov daje strana koja ovo prikazuje. */
export function ReadinessReport({
  readiness,
  renderAction,
}: {
  readiness: Readiness;
  /** Dugme ili link koji primenjuje uslove iz saveta. */
  renderAction?: (terms: OfferTerms, label: string) => ReactNode;
}) {
  const { overall, items, lowerRate, isPartial, incomeVerified } = readiness;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <ol className={styles.scale} aria-label={`Ukupna ocena ${overall}`}>
          {GRADES.map((grade) => (
            <li
              key={grade}
              className={styles.step}
              data-current={grade === overall}
              aria-hidden="true"
            >
              {grade}
            </li>
          ))}
        </ol>
        <div className="max-w-prose min-w-0">
          <strong className="block text-3xl leading-tight font-extrabold tracking-tight">
            {SUMMARY[overall].title}
          </strong>
          <p className="mt-1 text-lg">{SUMMARY[overall].text}</p>
          {isPartial && (
            <p className="mt-1 text-subtle">
              Ocena je nepotpuna, jer neki podaci{" "}
              <Link
                href="/dashboard/profile"
                className="font-semibold underline underline-offset-4"
              >
                na profilu
              </Link>{" "}
              nisu uneti.
            </p>
          )}
        </div>
      </div>

      {incomeVerified !== undefined && (
        <p
          className={`flex items-center gap-2 font-semibold ${incomeVerified ? "text-success" : ""}`}
        >
          {incomeVerified && (
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          )}
          {incomeVerified
            ? "Prihod potvrđen dokumentom"
            : "Prihod je onakav kakav je unet na profilu, bez potvrde dokumentom."}
        </p>
      )}

      <ul className="border-t border-border">
        {items.map(({ key, title, grade, fact, advice }) => {
          const outcome = advice && describeOutcome(advice, overall);
          return (
            <li key={key} className={styles.item}>
              <span className={styles.grade} data-grade={grade ?? "none"}>
                <span aria-hidden="true">{grade ?? "?"}</span>
                <span className="sr-only">
                  {grade ? `Ocena ${grade}` : "Nije ocenjeno"}
                </span>
              </span>
              <div className="min-w-0">
                <h3 className="text-xl font-extrabold tracking-tight">
                  {title}
                </h3>
                <p>{fact}</p>
              </div>
              {advice && (
                <div className={styles.advice}>
                  <p className="font-semibold">{advice.text}</p>
                  {outcome && <p className="text-subtle">{outcome}</p>}
                  {advice.terms && renderAction?.(advice.terms, title)}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {lowerRate && (
        <p className="max-w-prose">
          <strong>
            Šta ako dobijete {formatNumber(lowerRate.points)} p.p. nižu kamatu?
          </strong>{" "}
          Rata bi bila {formatMoney(lowerRate.monthlyPayment)}, a do kraja biste
          platili {formatMoney(Math.round(lowerRate.totalSaving))} manje. To je
          pretpostavka za pregovore, a ne ponuda.
        </p>
      )}
      <p className="max-w-prose text-sm text-subtle">
        Ocena je savet po našim pravilima. Ne menja kamatu, nije kreditni
        rejting i ne znači da će zahtev biti odobren.
      </p>
    </div>
  );
}
