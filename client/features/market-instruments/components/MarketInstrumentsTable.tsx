import { TextButton } from "@/features/admin/components/admin-ui";
import { formatAssetClass, formatPercent } from "@/lib/format";
import type { MarketInstrumentResponse } from "../types/Investments";

interface MarketInstrumentsTableProps {
  instruments: MarketInstrumentResponse[];
  isAdmin: boolean;
  onView: (item: MarketInstrumentResponse) => void;
  onEdit: (item: MarketInstrumentResponse) => void;
  onDelete: (item: MarketInstrumentResponse) => void;
}

const HEAD = "px-3 py-3 font-semibold first:pl-0";
const CELL = "px-3 py-3 first:pl-0";
const NUMBER = "text-right tabular-nums whitespace-nowrap";

function YieldCell({ value }: { value?: number }) {
  return (
    <td
      className={`${CELL} ${NUMBER} font-bold ${Number(value) < 0 ? "text-danger" : ""}`}
    >
      {formatPercent(value)}
    </td>
  );
}

export default function MarketInstrumentsTable({
  instruments,
  isAdmin,
  onView,
  onEdit,
  onDelete,
}: MarketInstrumentsTableProps) {
  return (
    <div className="relative overflow-x-auto border-t-2 border-foreground">
      <table className="w-full min-w-2xl text-left">
        <thead className="border-b border-border text-sm text-subtle">
          <tr>
            <th className={HEAD}>Instrument</th>
            <th className={HEAD}>Klasa</th>
            <th className={`${HEAD} text-right`}>Naknada</th>
            <th className={`${HEAD} text-right`}>Prinos, 5 god.</th>
            <th className={`${HEAD} text-right`}>Prinos, 10 god.</th>
            {isAdmin && (
              <th className={HEAD}>
                <span className="sr-only">Radnje</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {instruments.map((item) => (
            <tr key={item.id} className="border-b border-border hover:bg-muted">
              <td className={CELL}>
                <button
                  type="button"
                  onClick={() => onView(item)}
                  className="group cursor-pointer text-left"
                >
                  <strong className="block text-lg leading-snug group-hover:underline group-hover:underline-offset-4">
                    {item.name}
                  </strong>
                  <span className="text-subtle">{item.ticker}</span>
                </button>
              </td>
              <td className={CELL}>{formatAssetClass(item.asset_class)}</td>
              <td className={`${CELL} ${NUMBER}`}>
                {formatPercent(item.expense_ratio_pct)}
              </td>
              <YieldCell value={item.yields?.avg_yield_5y} />
              <YieldCell value={item.yields?.avg_yield_10y} />
              {isAdmin && (
                <td className={CELL}>
                  <div className="flex flex-col items-end xl:flex-row xl:justify-end xl:gap-5">
                    <TextButton
                      onClick={() => onEdit(item)}
                      label={`Izmenite: ${item.name}`}
                    >
                      Izmenite
                    </TextButton>
                    <TextButton
                      onClick={() => onDelete(item)}
                      label={`Obrišite: ${item.name}`}
                    >
                      Obrišite
                    </TextButton>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
