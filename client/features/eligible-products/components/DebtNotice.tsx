import type { ReactNode } from "react";
import {
  formatMoney,
  formatMonths,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { DebtFixes, OfferTerms, TermsFix } from "../types/product";

const money = (value: number) => formatMoney(Math.round(value));

/** Udeo zarade koji ide na rate, zapisan kao pokrivenost: 80% je 1,25 puta. */
const toCoverage = (sharePct: number) => formatNumber(100 / sharePct);

function describeInterest(change: number): string {
  const difference = Math.round(change);
  if (difference === 0) return "";
  return `, a kamata ukupno ${money(Math.abs(difference))} ${difference > 0 ? "viša" : "niža"}`;
}

function Option({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <li>
      <strong className="block text-2xl leading-tight font-extrabold tracking-tight">
        {title}
      </strong>
      <span className="mt-1 mb-2 block">{text}</span>
      {action}
    </li>
  );
}

/** Izmene od kojih je svaka sama dovoljna da rate stanu u ciljni udeo. */
export function DebtFixList({
  fixes,
  isBusiness,
  renderAction,
}: {
  fixes: DebtFixes;
  /** Firmama se cilj prikazuje kao pokrivenost rata zaradom. */
  isBusiness: boolean;
  /** Dugme ili link koji primenjuje predložene uslove. */
  renderAction?: (terms: OfferTerms, label: string) => ReactNode;
}) {
  const { downPayment, term, both, debtToClose, maxVehiclePrice } = fixes;
  const toOption = (
    title: string,
    fix: TermsFix,
    withDownPayment: boolean,
  ) => ({
    title,
    text: `Rata je ${money(fix.monthlyPayment)}${withDownPayment ? `, učešće ${money(fix.downPayment)}` : ""}${describeInterest(fix.interestChange)}.`,
    action: renderAction?.(
      { downPaymentPct: fix.downPaymentPct, tenureMonths: fix.months },
      title,
    ),
  });
  const options = [
    downPayment &&
      toOption(
        `Učešće ${formatPercent(downPayment.downPaymentPct)}`,
        downPayment,
        true,
      ),
    term && toOption(`Rok ${formatMonths(term.months)}`, term, false),
    both &&
      toOption(
        `Učešće ${formatPercent(both.downPaymentPct)} i rok ${formatMonths(both.months)}`,
        both,
        true,
      ),
    debtToClose !== null && {
      title: `${money(Math.ceil(debtToClose))} manje mesečnih obaveza`,
      text: "Zatvorite postojeću ratu ili smanjite limit kartica i minusa: 1.000 € limita je 50 € obaveze.",
      action: undefined,
    },
    !downPayment &&
      !term &&
      !both &&
      !!maxVehiclePrice && {
        title: `Vozilo do ${money(maxVehiclePrice)}`,
        text: "Okvirna cena, uz isto učešće i rok.",
        action: undefined,
      },
  ].filter((option) => !!option);

  if (options.length === 0) {
    return (
      <p>
        Ni najveće učešće ni najduži rok ne spuštaju rate dovoljno. Proverite
        povoljniju ponudu.
      </p>
    );
  }
  return (
    <>
      <p>
        {isBusiness
          ? `Da zarada pokrije sve rate bar ${toCoverage(fixes.targetDtiPct)} puta`
          : `Da sve rate budu do ${formatPercent(fixes.targetDtiPct)} prihoda`}
        , {options.length > 1 ? "dovoljno je jedno od ovoga:" : "potrebno je:"}
      </p>
      <ul className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => (
          <Option key={option.title} {...option} />
        ))}
      </ul>
    </>
  );
}

interface DebtNoticeProps {
  suitability: {
    debtZone: "ok" | "caution" | "over" | null;
    projectedDtiPct: number | null;
    maxDtiAllowedPct: number;
    cautionDtiPct: number;
    dscr: number | null;
    minDscr: number | null;
    debtFixes: DebtFixes | null;
  };
  onApply: (terms: OfferTerms) => void;
}

/** Upozorenje uz ponudu kada rate odnose previše prihoda, sa rešenjima. */
export function DebtNotice({ suitability, onApply }: DebtNoticeProps) {
  const { debtZone, projectedDtiPct, debtFixes } = suitability;
  if (debtZone !== "over" && debtZone !== "caution") return null;

  const isBusiness = suitability.minDscr !== null;
  const share = formatPercent(projectedDtiPct);
  const limit = formatPercent(suitability.maxDtiAllowedPct);
  return (
    <section
      className={`border-2 p-5 ${debtZone === "over" ? "border-danger" : "border-warning"}`}
    >
      <h2 className="text-2xl font-extrabold tracking-tight">
        {debtZone === "over"
          ? isBusiness
            ? "Rata je prevelika za zaradu firme"
            : "Rata je prevelika za vaše prihode"
          : "Blizu ste granice zaduženosti"}
      </h2>
      <p className="mt-1 mb-4 max-w-prose">
        {isBusiness
          ? `Zarada firme pokriva sve rate ${formatNumber(suitability.dscr)} puta. ${
              debtZone === "over"
                ? `Potrebno je bar ${formatNumber(suitability.minDscr)}.`
                : `Dovoljno je ${formatNumber(suitability.minDscr)}, ali savetujemo bar ${toCoverage(suitability.cautionDtiPct)}.`
            }`
          : debtZone === "over"
            ? `Na sve vaše rate bi išlo ${share} prihoda, a granica ove ponude je ${limit}.`
            : `Na sve vaše rate bi išlo ${share} prihoda. Ponuda dozvoljava ${limit}, ali savetujemo najviše ${formatPercent(suitability.cautionDtiPct)}.`}
      </p>
      {debtFixes && (
        <DebtFixList
          fixes={debtFixes}
          isBusiness={isBusiness}
          renderAction={(terms, label) => (
            <button
              type="button"
              onClick={() => onApply(terms)}
              className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
            >
              Primenite<span className="sr-only">: {label}</span>
            </button>
          )}
        />
      )}
    </section>
  );
}
