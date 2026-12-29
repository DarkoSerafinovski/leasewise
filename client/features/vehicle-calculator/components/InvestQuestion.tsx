"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatPercent } from "@/lib/format";
import { formatEuros } from "../format";
import type { PaymentOption, VehicleCostResult } from "../types/vehicle-cost";
import { SIMILAR_VEHICLES_ID } from "./SimilarVehicles";
import { PAYMENT_LABELS } from "./PaymentComparison";
import styles from "../page/calculator.module.css";

const emptySubscribe = () => () => {};

/** Prelaz ka self-fundingu: koliko uloženi novac mora da donese da rate imaju smisla. */
export function InvestQuestion({
  result,
  hasSimilarVehicles,
}: {
  result: VehicleCostResult;
  hasSimilarVehicles: boolean;
}) {
  const { isAuthenticated } = useAuth();
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isLoggedIn = isMounted && isAuthenticated;

  const cash = result.options.find(({ key }) => key === "cash");
  const best = result.options
    .filter(
      (option): option is PaymentOption & { breakEvenReturnPct: number } =>
        option.keepsVehicle && option.breakEvenReturnPct !== null,
    )
    .sort((a, b) => a.breakEvenReturnPct - b.breakEvenReturnPct)[0];
  if (!cash || !best) return null;

  const saved = formatEuros(cash.upfront - best.upfront);
  const extra = Math.round(best.totalCost - cash.totalCost);
  const name = PAYMENT_LABELS[best.key];

  return (
    <section className={styles.invest} aria-labelledby="invest-title">
      <h2 id="invest-title">
        Imate novac, ali ne želite sve da date odjednom?
      </h2>
      {best.breakEvenReturnPct > 0 ? (
        <p>
          {name} je {formatEuros(extra)} skuplji od keša, ali vam na početku
          ostaje {saved}. Isplati se tek ako taj novac donosi više od{" "}
          <strong>
            {formatPercent(Math.round(best.breakEvenReturnPct * 10) / 10)}{" "}
            godišnje
          </strong>
          , posle poreza i troškova. Takav prinos nije siguran.
        </p>
      ) : (
        <p>
          {name} vas košta {formatEuros(Math.abs(extra))} manje od keša, a na
          početku vam ostaje {saved}. Isplati se i bez ulaganja tog novca.
        </p>
      )}
      {hasSimilarVehicles ? (
        <a href={`#${SIMILAR_VEHICLES_ID}`} className={styles.cta}>
          Izaberite vozilo za simulaciju
        </a>
      ) : (
        <Link
          href={isLoggedIn ? "/assets" : "/register"}
          className={styles.cta}
        >
          {isLoggedIn
            ? "Pokrenite simulaciju"
            : "Napravite nalog za simulaciju"}
        </Link>
      )}
      <p className={styles.investNote}>
        Simulacija računa koliko je verovatno da prinos pokrije rate.
      </p>
    </section>
  );
}
