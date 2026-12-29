import { formatMoney, formatPercent } from "@/lib/format";
import type { FinancingWay, RentalLimit } from "../../types/SimulationInsights";
import { NoteList, ReportSection, Stat } from "./ReportSection";
import styles from "./report.module.css";

const WAY_CASES: Record<FinancingWay, string> = {
  cash: "Od kupovine za keš",
  loan: "Od kredita",
  financial_lease: "Od finansijskog lizinga",
  operating_lease: "",
};

const money = (value: number) => formatMoney(Math.round(value));
const formatLimit = (value: number | null) =>
  value === null ? "nikad" : `do ${money(value)}`;

function describeOffer(maxRent: number | null, offerRent: number): string {
  const offer = `Najpovoljnija zakupnina u našim ponudama je ${money(offerRent)}`;
  if (maxRent === null) return `${offer}.`;
  const difference = Math.round(maxRent - offerRent);
  return difference >= 0
    ? `${offer}, dakle ${money(difference)} ispod granice: zakup se isplati.`
    : `${offer}, dakle ${money(-difference)} iznad granice: isplativija je kupovina.`;
}

/** Granica za zakup, za korisnika koji negde dobije ponudu za najam. */
export function RentalLimitSection({
  limit,
  isCompany,
}: {
  limit: RentalLimit;
  isCompany: boolean;
}) {
  const { maxRent, cautiousMaxRent, byWay, servicesPerMonth, offerRent } =
    limit;
  const { downPaymentPct, maxRentWithoutDownPayment } = limit;
  const highest = Math.max(maxRent ?? 0, offerRent ?? 0) * 1.2;
  const toPosition = (value: number) => `${(value / highest) * 100}%`;
  const notes = [
    "Računamo isto vozilo, učešće, rok i portfolio. Na kraju zakupa vozilo vraćate, a kod kupovine vam ostaje.",
    "Granica zavisi od procene koliko će vozilo vredeti na kraju. Ako brže gubi na vrednosti, zakup se isplati i uz višu zakupninu.",
    "Nisu uračunati ograničenje kilometraže i naknade pri vraćanju vozila.",
  ];
  if (isCompany) notes.push("Razlika u porezu za firme nije uračunata.");

  return (
    <ReportSection
      title="Do koje zakupnine se zakup isplati"
      description="Kada dobijete ponudu za zakup, uporedite je sa ovim iznosom."
    >
      <div>
        <p>
          <span className="block text-5xl leading-none font-extrabold tracking-tight">
            {maxRent === null ? "Ne isplati se" : `Do ${money(maxRent)}`}
          </span>
          <span className="mt-2 block text-lg font-semibold">
            {maxRent === null
              ? "kupovina je bolja uz svaku zakupninu"
              : `mesečno je zakup bolji od svakog načina kupovine${downPaymentPct > 0 ? `, uz učešće od ${formatPercent(downPaymentPct)}` : ""}`}
          </span>
        </p>
        {maxRent !== null && offerRent !== null && (
          <div className={`my-4 ${styles.meter}`} aria-hidden="true">
            <div
              className={styles.fill}
              data-over={offerRent > maxRent}
              style={{ width: toPosition(offerRent) }}
            />
            <span
              className={styles.limit}
              style={{ left: toPosition(maxRent) }}
            />
          </div>
        )}
        {offerRent !== null && (
          <p className="mt-3 max-w-prose">
            {describeOffer(maxRent, offerRent)}
            {maxRent !== null && " Traka je ta ponuda, a crta granica."}
          </p>
        )}
      </div>
      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-3">
        {downPaymentPct > 0 && (
          <Stat
            label="Ako za zakup ne dajete učešće"
            value={formatLimit(maxRentWithoutDownPayment)}
            hint="Učešće za zakup se ne vraća, pa bez njega zakupnina može da bude viša."
          />
        )}
        {maxRent !== null && servicesPerMonth > 0 && (
          <Stat
            label="Ako su u ceni servisi i osiguranje"
            value={formatLimit(maxRent + servicesPerMonth)}
            hint={`Njih inače plaćate sami, oko ${money(servicesPerMonth)} mesečno.`}
          />
        )}
        <Stat
          label="Uz upola manji prinos ulaganja"
          value={formatLimit(cautiousMaxRent)}
          hint="Uz zakup vam više novca ostaje uloženo, a ono tada manje zaradi."
        />
      </dl>
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">
          Kada je zakup bolji
        </h3>
        <dl className="mt-4 grid gap-x-10 gap-y-4 sm:grid-cols-3">
          {byWay.map(({ way, maxRent: value }) => (
            <Stat key={way} label={WAY_CASES[way]} value={formatLimit(value)} />
          ))}
        </dl>
      </div>
      <NoteList notes={notes} />
    </ReportSection>
  );
}
