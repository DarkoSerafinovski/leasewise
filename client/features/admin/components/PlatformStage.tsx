import Link from "next/link";
import { Car } from "@/components/public/Car";
import type { AdminAnalytics } from "@/features/analytics/types";
import dashboard from "@/features/dashboard/components/dashboard.module.css";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { formatNumber } from "@/lib/format";
import styles from "./admin-overview.module.css";

const FACTS = [
  ["customers", "Novi kupci"],
  ["views", "Otvorene ponude"],
  ["inquiries", "Poslati upiti"],
  ["won", "Dogovoreno"],
];

/** Vozilo stiže onoliko daleko koliko ima simulacija u odnosu na prvo. */
function VehicleRace({ vehicles }: Pick<AdminAnalytics, "vehicles">) {
  const most = vehicles[0]?.simulations ?? 1;
  return (
    <div className={styles.race}>
      <h3 className="font-semibold text-subtle">
        Vozila sa najviše simulacija
      </h3>
      <ol>
        {vehicles.map(({ id, name, bodyType, simulations }) => (
          <li key={id} className={styles.lane}>
            <Link href={`/assets/${id}`} className={styles.name}>
              {name}
            </Link>
            <strong className="text-xl tabular-nums">
              {formatNumber(simulations)}
            </strong>
            <span className={styles.track}>
              <span style={{ width: `${(simulations / most) * 100}%` }}>
                <Car body={bodyType} />
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Poslednjih 30 dana na platformi, bez podataka o pojedinačnim kupcima. */
export function PlatformStage({ steps, vehicles }: AdminAnalytics) {
  const find = (key: string) => steps.find((step) => step.key === key);
  const simulations = find("simulations");

  return (
    <section className={`band ${styles.stage}`}>
      <div className={styles.lead}>
        <h2 className="text-2xl leading-tight font-extrabold tracking-tight">
          Poslednjih 30 dana
        </h2>
        <p className="mt-5">
          <span className={`block ${dashboard.figure}`}>
            <AnimatedNumber
              value={simulations?.now ?? 0}
              format={formatNumber}
            />
          </span>
          <span className="mt-3 block text-2xl leading-tight font-extrabold tracking-tight">
            Sačuvane simulacije
          </span>
          {typeof simulations?.before === "number" && (
            <span className="mt-1 block text-subtle">
              U 30 dana pre toga: {formatNumber(simulations.before)}
            </span>
          )}
        </p>
        <Link href="/admin/statistika" className={`mt-7 ${dashboard.action}`}>
          Otvorite statistiku
        </Link>
      </div>
      {vehicles.length > 0 && <VehicleRace vehicles={vehicles} />}
      <dl className={styles.facts}>
        {FACTS.map(([key, label]) => (
          <div key={key}>
            <dt className="text-subtle">{label}</dt>
            <dd className="text-xl font-extrabold tracking-tight tabular-nums sm:text-2xl">
              {formatNumber(find(key)?.now ?? 0)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
