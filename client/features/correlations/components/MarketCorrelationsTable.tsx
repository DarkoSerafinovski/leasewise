import { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";
import { MarketCorrelationResponse } from "../types/Correlations";
import { MarketCorrelationRow } from "./MarketCorrelationRow";
import { useAuth } from "@/context/AuthContext";

interface MarketCorrelationsTableProps {
  correlations: MarketCorrelationResponse[];
  instruments: MarketInstrumentResponse[];
  loading: boolean;
  onEdit: (item: MarketCorrelationResponse) => void;
  onDelete: (id: string) => void;
}

export function MarketCorrelationsTable({
  correlations,
  instruments,
  loading,
  onEdit,
  onDelete,
}: MarketCorrelationsTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const colSpanCount = isAdmin ? 5 : 4;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-187.5 text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
            <th className="py-4 px-6">Instrument A</th>
            <th className="py-4 px-6">Instrument B</th>
            <th className="py-4 px-6">Koeficijent (-1 do 1)</th>
            <th className="py-4 px-6">Poslednje Ažurirano</th>
            {isAdmin && <th className="py-4 px-6 text-right">Akcije</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-800 text-sm">
          {loading && correlations.length === 0 ? (
            <tr>
              <td
                colSpan={colSpanCount}
                className="py-8 px-6 text-center text-gray-500"
              >
                Učitavanje korelacija...
              </td>
            </tr>
          ) : correlations.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 px-6 text-center text-gray-500">
                Nema unetih korelacija.
              </td>
            </tr>
          ) : (
            correlations.map((item) => (
              <MarketCorrelationRow
                key={item.id}
                item={item}
                instruments={instruments}
                onEdit={onEdit}
                onDelete={onDelete}
                isAdmin={isAdmin}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
