import Link from "next/link";
import { VehicleScene } from "@/features/assets-catalog/components/VehicleScene";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import type { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatDate, formatMonths } from "@/lib/format";
import {
  savedCashAdvantage,
  simulationTypeLabel,
} from "../utils/dashboard-metrics";

const cardClassName =
  "grid border-2 border-foreground md:grid-cols-[1.1fr_1fr]";

/** Poslednja simulacija, da korisnik nastavi tamo gde je stao. */
export function LatestSimulation({
  simulation,
}: {
  simulation: SimulationItemResponse;
}) {
  const { data: vehicle } = useVehicle(simulation.asset_id);
  const advantage = savedCashAdvantage(simulation);

  return (
    <Link
      href={`/simulations/${simulation.id}`}
      className={`group ${cardClassName}`}
    >
      <VehicleScene vehicle={vehicle?.vehicle ?? null} className="min-h-56" />
      <div className="flex flex-col p-6 sm:p-8">
        <p className="text-subtle">
          Poslednja simulacija, {formatDate(simulation.createdAt)}
        </p>
        <h2 className="mt-1 text-2xl leading-tight font-extrabold tracking-tight">
          {simulation.asset.name}
        </h2>
        {advantage === null ? (
          <p className="mt-6 max-w-[34ch] text-lg">
            Ovaj zakup je sačuvan po starom obračunu. Pokrenite ga ponovo.
          </p>
        ) : (
          <p className="mt-6">
            <span
              className={`block text-5xl leading-none font-extrabold tracking-tight ${
                advantage >= 0 ? "text-success" : "text-danger"
              }`}
            >
              {formatEuros(Math.abs(advantage))}
            </span>
            <span className="mt-2 block text-lg font-semibold">
              {advantage >= 0 ? "bolje od keša" : "lošije od keša"}
            </span>
          </p>
        )}
        <p className="mt-6 text-subtle">
          {simulationTypeLabel(simulation)},{" "}
          {formatEuros(Number(simulation.result.monthlyPayment))} mesečno na{" "}
          {formatMonths(simulation.loanTermMonths)}
        </p>
        <p className="mt-auto pt-6 font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">
          Otvorite rezultat
        </p>
      </div>
    </Link>
  );
}

/** Nov korisnik: prvi korak umesto praznih brojeva. */
export function FirstSimulation() {
  return (
    <section className={cardClassName}>
      <VehicleScene vehicle={null} className="min-h-56" />
      <div className="p-6 sm:p-8">
        <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-balance">
          Koje vozilo želite da platite pametnije?
        </h2>
        <p className="mt-3 max-w-[40ch] text-lg text-subtle">
          Izaberite ga, a mi ćemo uporediti keš, kredit ili lizing i
          self-funding.
        </p>
        <Link
          href="/assets"
          className="mt-6 inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
        >
          Izaberite vozilo
        </Link>
      </div>
    </section>
  );
}
