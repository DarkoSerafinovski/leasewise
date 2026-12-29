import Link from "next/link";
import type { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatMonths } from "@/lib/format";
import {
  savedCashAdvantage,
  simulationTypeLabel,
} from "../utils/dashboard-metrics";

/** Poslednje simulacije na istoj skali: desno su bolje od keša, levo lošije. */
export function SimulationsVsCash({
  simulations,
  total,
}: {
  simulations: SimulationItemResponse[];
  total: number;
}) {
  const rows = simulations.map((simulation) => ({
    simulation,
    advantage: savedCashAdvantage(simulation),
  }));
  const largest = Math.max(
    ...rows.map(({ advantage }) => Math.abs(advantage ?? 0)),
    1,
  );

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Vaše simulacije u odnosu na keš
        </h2>
        <Link
          href="/simulations"
          className="font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
        >
          Sve simulacije ({total})
        </Link>
      </div>
      <ul className="mt-4 border-t-2 border-foreground">
        {rows.map(({ simulation, advantage }) => (
          <li key={simulation.id} className="border-b border-border">
            <Link
              href={`/simulations/${simulation.id}`}
              className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-4 hover:bg-muted md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_9rem]"
            >
              <span className="min-w-0">
                <span className="block text-lg leading-snug font-bold">
                  {simulation.asset.name}
                </span>
                <span className="text-subtle">
                  {simulationTypeLabel(simulation)},{" "}
                  {formatMonths(simulation.loanTermMonths)}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="relative order-last col-span-2 h-4 bg-muted md:order-none md:col-span-1"
              >
                {advantage !== null && (
                  <span
                    className={`absolute inset-y-0 ${
                      advantage >= 0
                        ? "left-1/2 bg-success-solid"
                        : "right-1/2 bg-danger-solid"
                    }`}
                    style={{
                      width: `${(Math.abs(advantage) / largest) * 50}%`,
                    }}
                  />
                )}
                <span className="absolute -inset-y-1.5 left-1/2 w-0.5 -translate-x-1/2 bg-foreground" />
              </span>
              <span className="text-right">
                {advantage === null ? (
                  <span className="text-subtle">stari obračun</span>
                ) : (
                  <>
                    <span className="block text-xl leading-tight font-extrabold">
                      {formatEuros(Math.abs(advantage))}
                    </span>
                    <span
                      className={
                        advantage >= 0 ? "text-success" : "text-danger"
                      }
                    >
                      {advantage >= 0 ? "bolje" : "lošije"}
                    </span>
                  </>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
