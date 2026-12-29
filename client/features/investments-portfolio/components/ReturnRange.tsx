import { formatPercent } from "@/lib/format";
import styles from "./portfolio.module.css";

/** Ista skala na svim karticama, da se rasponi mogu porediti. */
const SCALE_LIMIT = 40;

const toPosition = (value: number) =>
  ((Math.min(Math.max(value, -SCALE_LIMIT), SCALE_LIMIT) + SCALE_LIMIT) /
    (2 * SCALE_LIMIT)) *
  100;

/** Prinos u lošijoj i boljoj godini: očekivani, umanjen i uvećan za rizik. */
export function ReturnRange({
  returnPct,
  volatilityPct,
}: {
  returnPct: number;
  volatilityPct: number;
}) {
  const low = returnPct - volatilityPct;
  const high = returnPct + volatilityPct;
  const left = toPosition(low);

  return (
    <div>
      <div className={styles.scale} aria-hidden="true">
        <div
          className={styles.span}
          style={{ left: `${left}%`, width: `${toPosition(high) - left}%` }}
        />
        <div className={styles.zero} />
        <div
          className={styles.dot}
          style={{ left: `${toPosition(returnPct)}%` }}
        />
      </div>
      <dl className="mt-2 flex justify-between gap-4">
        <div>
          <dt className={styles.soft}>Lošija godina</dt>
          <dd className="font-bold">{formatPercent(low)}</dd>
        </div>
        <div className="text-right">
          <dt className={styles.soft}>Bolja godina</dt>
          <dd className="font-bold">{formatPercent(high)}</dd>
        </div>
      </dl>
    </div>
  );
}
