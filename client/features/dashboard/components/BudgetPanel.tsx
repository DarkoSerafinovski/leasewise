import Link from "next/link";
import type { UserProfileResponse } from "@/features/profile/types/profile";
import type { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatNumber, formatPercent } from "@/lib/format";
import { getBudget, SAFE_SHARE_PCT } from "../utils/dashboard-metrics";
import styles from "./dashboard.module.css";

/** Koliko prihoda ide na rate, sada i uz ratu izabranog vozila. */
export function BudgetPanel({
  profile,
  simulation,
}: {
  profile: UserProfileResponse;
  simulation: SimulationItemResponse | undefined;
}) {
  const budget = getBudget(profile, simulation);
  const isCompany = !!profile.businessProfile;

  if (!budget) {
    return (
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Kolika rata vam odgovara?</h2>
        <p className="mt-2 max-w-[40ch] text-lg text-subtle">
          Unesite {isCompany ? "zaradu firme" : "prihod"}, pa ćemo uz svako
          vozilo pokazati koliko vam ostaje.
        </p>
        <Link href="/dashboard/profile" className={`mt-6 ${styles.primary}`}>
          {isCompany ? "Unesite zaradu" : "Unesite prihod"}
        </Link>
      </section>
    );
  }

  const { income, obligations, payment, left, sharePct } = budget;
  const isOver = !isCompany && sharePct > SAFE_SHARE_PCT;
  const toWidth = (amount: number) =>
    `${Math.min((amount / income) * 100, 100)}%`;
  const parts = [
    { label: "Sadašnje rate", amount: obligations, kind: "now" },
    ...(simulation
      ? [{ label: simulation.asset.name, amount: payment, kind: "new" }]
      : []),
  ].filter(({ amount }) => amount > 0);

  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>
        {left >= 0 ? (
          <>
            Ostaje vam {formatEuros(left)}
            <span className="font-semibold text-subtle">
              {" "}
              od {formatEuros(income)} mesečno
            </span>
          </>
        ) : (
          `Nedostaje vam ${formatEuros(-left)} mesečno`
        )}
      </h2>

      {parts.length > 0 && (
        <div className={styles.budget} aria-hidden="true">
          {parts.map(({ kind, amount }) => (
            <span
              key={kind}
              data-kind={kind}
              style={{ width: toWidth(amount) }}
            />
          ))}
          {!isCompany && (
            <i className={styles.mark} style={{ left: `${SAFE_SHARE_PCT}%` }} />
          )}
        </div>
      )}

      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 empty:hidden">
        {parts.map(({ kind, label, amount }) => (
          <li key={kind} className="flex items-center gap-2">
            <span className={styles.key} data-kind={kind} />
            {label} <strong>{formatEuros(amount)}</strong>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-[60ch] text-subtle">
        {parts.length === 0 ? (
          "Nemate mesečnih rata."
        ) : (
          <>
            <strong className={isOver ? "text-danger" : "text-foreground"}>
              {formatPercent(Math.round(sharePct * 10) / 10)}
            </strong>{" "}
            {isCompany ? "zarade" : "prihoda"} ide na rate
            {isCompany
              ? profile.dscr === null
                ? "."
                : `. Sadašnje rate zarada pokriva ${formatNumber(profile.dscr)} puta.`
              : `. Savetujemo najviše ${SAFE_SHARE_PCT}%, to je crta na traci.`}
            {simulation?.simulationType === "self_funding" &&
              " Kod self-fundinga ratu plaća uloženi novac, ali računajte kao da je plaćate sami."}
          </>
        )}
      </p>
      <Link href="/dashboard/profile" className={`mt-auto ${styles.link}`}>
        {isCompany ? "Izmenite zaradu i dugove" : "Izmenite prihod i dugove"}
      </Link>
    </section>
  );
}
