import { formatPercent } from "@/lib/format";
import { usePortfolioPreview } from "../hooks/usePortfolios";
import type {
  InvestmentPortfolioResponse,
  PortfolioCompositionResponse,
} from "../types/Portfolios";
import { fitsRiskProfile } from "../portfolio-fit";
import { FitLabel } from "./FitLabel";
import { ReturnRange } from "./ReturnRange";
import styles from "./portfolio.module.css";

const VISIBLE_INSTRUMENTS = 3;

interface PortfolioCardProps {
  portfolio: InvestmentPortfolioResponse;
  isSimulationMode: boolean;
  isBusy: boolean;
  /** Najveći rizik koji odgovara korisniku, ako je popunio upitnik. */
  maxRiskScore?: number;
  onEdit: () => void;
  onToggleActive: () => void;
  onSelectForSimulation: () => void;
}

function Instruments({ items }: { items: PortfolioCompositionResponse[] }) {
  return (
    <ul>
      {items.map(({ id, instrument, allocation_pct }) => (
        <li key={id} className={styles.row}>
          <span className="min-w-0">
            <strong>{instrument?.ticker}</strong>{" "}
            <span className={styles.soft}>
              {instrument?.name ?? "Instrument"}
            </span>
          </span>
          <strong>{formatPercent(allocation_pct)}</strong>
          <span
            aria-hidden="true"
            className={styles.share}
            style={{ width: `${Number(allocation_pct)}%` }}
          />
        </li>
      ))}
    </ul>
  );
}

export function PortfolioCard({
  portfolio,
  isSimulationMode,
  isBusy,
  maxRiskScore,
  onEdit,
  onToggleActive,
  onSelectForSimulation,
}: PortfolioCardProps) {
  const { is_active: isActive, compositions = [] } = portfolio;
  const { data, isError } = usePortfolioPreview(compositions);
  const sorted = [...compositions].sort(
    (a, b) => Number(b.allocation_pct) - Number(a.allocation_pct),
  );
  const hidden = sorted.slice(VISIBLE_INSTRUMENTS);

  return (
    <article className={styles.card} data-active={isActive}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-2xl leading-tight font-extrabold tracking-tight">
          {portfolio.name}
        </h2>
        {isActive && <p className="font-semibold">Aktivan</p>}
      </div>

      <div className="mt-4 mb-6 min-h-40">
        {data ? (
          <>
            <p className={styles.figure}>
              {formatPercent(data.expectedAnnualReturnPct)}
            </p>
            <p className={`mt-1 mb-4 ${styles.soft}`}>
              očekivani prinos godišnje
            </p>
            <ReturnRange
              returnPct={data.expectedAnnualReturnPct}
              volatilityPct={data.annualVolatilityPct}
            />
            <div className="mt-4">
              <FitLabel fits={fitsRiskProfile(data.riskScore, maxRiskScore)} />
            </div>
          </>
        ) : (
          <p className={styles.soft}>
            {isError ? "Prinos trenutno nije dostupan." : "Računamo prinos..."}
          </p>
        )}
      </div>

      <Instruments items={sorted.slice(0, VISIBLE_INSTRUMENTS)} />
      {hidden.length > 0 && (
        <details className={styles.more}>
          <summary>Prikaži ostale ({hidden.length})</summary>
          <Instruments items={hidden} />
        </details>
      )}

      <div className={styles.actions}>
        {isSimulationMode ? (
          <button
            type="button"
            className={styles.main}
            disabled={isBusy}
            onClick={onSelectForSimulation}
          >
            {isActive ? "Izaberite" : "Aktivirajte i izaberite"}
          </button>
        ) : (
          <>
            {!isActive && (
              <button
                type="button"
                className={styles.main}
                disabled={isBusy}
                onClick={onToggleActive}
              >
                Aktivirajte
              </button>
            )}
            <button type="button" className={styles.second} onClick={onEdit}>
              Izmenite
            </button>
            {isActive && (
              <button
                type="button"
                className={styles.second}
                disabled={isBusy}
                onClick={onToggleActive}
              >
                Isključite
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
