import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatMonths, formatPercent } from "@/lib/format";
import type { Demand } from "../types";
import { AnalyticsSection } from "./AnalyticsPage";

/** Tipični uslovi iz sačuvanih simulacija. */
export function DemandSection({ demand }: { demand: Demand }) {
  return (
    <AnalyticsSection
      title="Šta kupci traže"
      lead="Srednje vrednosti iz sačuvanih simulacija: pola kupaca je iznad, a pola ispod."
    >
      {demand ? (
        <dl className="grid gap-x-10 gap-y-5 border-t-2 border-foreground pt-5 sm:grid-cols-3">
          {[
            ["Cena vozila", formatEuros(demand.price)],
            ["Učešće", formatPercent(demand.downPaymentPct)],
            ["Rok", formatMonths(demand.months)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-subtle">{label}</dt>
              <dd className="text-4xl font-extrabold tracking-tight">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="border-t-2 border-foreground pt-4 text-lg">
          Prikazuje se kada simulacije sačuva bar pet različitih kupaca, da
          podatak ne bi otkrio pojedinca.
        </p>
      )}
    </AnalyticsSection>
  );
}
