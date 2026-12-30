import Link from "next/link";
import { usePortfolioPreview } from "@/features/investments-portfolio/hooks/usePortfolios";
import type { InvestmentPortfolioResponse } from "@/features/investments-portfolio/types/Portfolios";
import { formatPercent } from "@/lib/format";
import { getPortfolioParts } from "../utils/dashboard-metrics";
import styles from "./dashboard.module.css";

/** Aktivan portfolio: koliko donosi i od čega se sastoji. */
export function PortfolioPanel({
  portfolio,
}: {
  portfolio: InvestmentPortfolioResponse | null;
}) {
  const { data: preview } = usePortfolioPreview(portfolio?.compositions ?? []);

  if (!portfolio) {
    return (
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Još nemate portfolio</h2>
        <p className="mt-2 text-lg text-subtle">
          Iz njega se u self-fundingu plaćaju rate.
        </p>
        <Link href="/dashboard/portfolios" className={`mt-6 ${styles.primary}`}>
          Napravite portfolio
        </Link>
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>{portfolio.name}</h2>
      {preview && (
        <p className="mt-1 text-subtle">
          <strong className="text-foreground">
            {formatPercent(preview.expectedAnnualReturnPct)}
          </strong>{" "}
          očekivani prinos godišnje
        </p>
      )}
      <ul className="mt-5 space-y-3">
        {getPortfolioParts(portfolio).map(({ name, pct }) => (
          <li key={name}>
            <span className="flex justify-between gap-4">
              <span className="truncate">{name}</span>
              <strong>{formatPercent(pct)}</strong>
            </span>
            <span
              aria-hidden="true"
              className="mt-1 block h-1.5 bg-primary"
              style={{ width: `${pct}%` }}
            />
          </li>
        ))}
      </ul>
      <Link href="/dashboard/portfolios" className={`mt-auto ${styles.link}`}>
        Pogledajte portfolije
      </Link>
    </section>
  );
}
