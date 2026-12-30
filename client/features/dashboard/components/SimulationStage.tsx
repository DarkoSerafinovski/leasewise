import Link from "next/link";
import { Car } from "@/components/public/Car";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import type { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatDate, formatMonths, formatPercent } from "@/lib/format";
import {
  savedCashAdvantage,
  simulationTypeLabel,
} from "../utils/dashboard-metrics";
import styles from "./dashboard.module.css";

/** Oblik vozila se čeka, da se na putu ne pojavi prvo pogrešna karoserija. */
function SimulatedCar({ assetId }: { assetId: string }) {
  const { data, isPending } = useVehicle(assetId);
  return isPending ? null : (
    <Car body={data?.vehicle?.body_type} viewBox="0 -60 1000 400" />
  );
}

function Outcome({ advantage }: { advantage: number | null }) {
  if (advantage === null) {
    return (
      <p className="mt-5 max-w-[30ch] text-xl font-semibold">
        Ovaj zakup je sačuvan po starom obračunu. Pokrenite ga ponovo.
      </p>
    );
  }
  return (
    <p className="mt-5">
      <span className={`block ${styles.figure}`}>
        <AnimatedNumber value={Math.abs(advantage)} format={formatEuros} />
      </span>
      <span className="mt-3 block text-2xl leading-tight font-extrabold tracking-tight">
        {advantage === 0
          ? "razlike, isto kao keš"
          : advantage > 0
            ? "bolje od keša"
            : "lošije od keša"}
      </span>
    </p>
  );
}

function StageCar({
  simulation,
  isSelected,
  onSelect,
}: {
  simulation: SimulationItemResponse;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const advantage = savedCashAdvantage(simulation);
  return (
    <li>
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onSelect}
        className={styles.pick}
      >
        <span className={styles.pickCar}>
          <SimulatedCar assetId={simulation.asset_id} />
        </span>
        <span className="leading-tight font-bold">{simulation.asset.name}</span>
        <span className={styles.soft}>
          {simulationTypeLabel(simulation)},{" "}
          {formatMonths(simulation.loanTermMonths)}
        </span>
        <span
          className={styles.difference}
          data-better={advantage === null ? undefined : advantage >= 0}
        >
          {advantage === null
            ? "stari obračun"
            : `${formatEuros(Math.abs(advantage))} ${advantage >= 0 ? "bolje" : "lošije"}`}
        </span>
      </button>
    </li>
  );
}

/** Izabrana simulacija na velikoj sceni, a ispod nje ostala vozila za izbor. */
export function SimulationStage({
  simulations,
  selected,
  onSelect,
  total,
}: {
  simulations: SimulationItemResponse[];
  selected: SimulationItemResponse;
  onSelect: (id: string) => void;
  total: number;
}) {
  const facts = [
    ["Mesečna rata", formatEuros(Number(selected.result.monthlyPayment))],
    ["Učešće", formatPercent(selected.down_payment_pct)],
    ["Rok", formatMonths(selected.loanTermMonths)],
  ];

  return (
    <div>
      <section className={`band ${styles.stage}`}>
        <div className={styles.lead}>
          <h2 className="text-2xl leading-tight font-extrabold tracking-tight">
            {selected.asset.name}
          </h2>
          <p className="text-subtle">
            {simulationTypeLabel(selected)}, {formatDate(selected.createdAt)}
          </p>
          <Outcome advantage={savedCashAdvantage(selected)} />
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={`/simulations/${selected.id}`}
              className={styles.action}
            >
              Otvorite rezultat
            </Link>
            <Link
              href={`/dashboard/plan?simulacija=${selected.id}`}
              className="py-2 font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
            >
              Napravite plan
            </Link>
          </div>
        </div>
        {/* Nov ključ: svako izabrano vozilo ponovo doveze na scenu. */}
        <div key={selected.id} className={styles.road}>
          <SimulatedCar assetId={selected.asset_id} />
        </div>
        <dl className={styles.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-subtle">{label}</dt>
              <dd className="text-xl font-extrabold tracking-tight sm:text-2xl">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {simulations.length > 1 && (
        <ul className={styles.picks} aria-label="Vaše poslednje simulacije">
          {simulations.map((simulation) => (
            <StageCar
              key={simulation.id}
              simulation={simulation}
              isSelected={simulation.id === selected.id}
              onSelect={() => onSelect(simulation.id)}
            />
          ))}
        </ul>
      )}
      {total > simulations.length && (
        <p className="mt-3 text-right">
          <Link
            href="/simulations"
            className="inline-block py-2 font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
          >
            Sve simulacije ({total})
          </Link>
        </p>
      )}
    </div>
  );
}
