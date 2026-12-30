import { TextButton } from "@/features/admin/components/admin-ui";
import { formatDate, formatNumber } from "@/lib/format";
import { getCorrelationMeaning } from "../correlation-meaning";
import type { MarketCorrelationResponse } from "../types/Correlations";
import { CorrelationScale } from "./CorrelationScale";

interface CorrelationItemProps {
  item: MarketCorrelationResponse;
  /** Jedini izabrani par: isti sadržaj, ali krupno. */
  isFeatured: boolean;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function CorrelationItem({
  item,
  isFeatured,
  isAdmin,
  onEdit,
  onDelete,
}: CorrelationItemProps) {
  const { instrument_a: a, instrument_b: b } = item;
  const value = Number(item.correlation_coefficient);
  const meaning = getCorrelationMeaning(value, a.ticker, b.ticker);

  return (
    <li
      className={
        isFeatured
          ? "grid gap-6 bg-muted p-5 sm:p-8 lg:grid-cols-2 lg:gap-x-12"
          : "grid gap-x-8 gap-y-3 bg-muted px-5 py-5 sm:px-7 md:grid-cols-2 lg:grid-cols-[4fr_3fr_5fr]"
      }
    >
      <div className={isFeatured ? "lg:col-span-2" : ""}>
        <h2
          className={`font-extrabold ${isFeatured ? "text-3xl sm:text-4xl" : "text-lg"}`}
        >
          {a.ticker} i {b.ticker}
        </h2>
        <p className="text-sm text-subtle">
          {a.name}
          <br />
          {b.name}
        </p>
      </div>

      <div>
        <p
          className={`leading-none font-extrabold tracking-tight ${isFeatured ? "mb-4 text-6xl sm:text-7xl" : "mb-3 text-2xl"}`}
        >
          {formatNumber(value)}
        </p>
        <CorrelationScale value={value} />
        {isFeatured && (
          <p
            aria-hidden="true"
            className="mt-2 grid grid-cols-3 text-sm text-subtle"
          >
            <span>-1 suprotno</span>
            <span className="text-center">0</span>
            <span className="text-right">1 isto</span>
          </p>
        )}
      </div>

      <div
        className={
          isFeatured ? "self-end text-lg" : "md:col-span-2 lg:col-span-1"
        }
      >
        <p className={`font-bold ${isFeatured ? "text-2xl" : ""}`}>
          {meaning.title}
        </p>
        <p className="text-subtle">{meaning.text}</p>
        {(isFeatured || isAdmin) && (
          <p className="mt-2 text-sm text-subtle">
            Ažurirano {formatDate(item.last_calculated)}
          </p>
        )}
        {isAdmin && (
          <div className="mt-1 flex gap-6">
            <TextButton
              onClick={onEdit}
              label={`Izmenite: ${a.ticker} i ${b.ticker}`}
            >
              Izmenite
            </TextButton>
            <TextButton
              onClick={onDelete}
              label={`Obrišite: ${a.ticker} i ${b.ticker}`}
            >
              Obrišite
            </TextButton>
          </div>
        )}
      </div>
    </li>
  );
}
