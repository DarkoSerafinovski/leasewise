import { useAuth } from "@/context/AuthContext";
import { MarketInstrumentResponse } from "../types/Investments";
import MarketInstrumentRow from "./MarketInstrumentRow";

interface MarketInstrumentsTableProps {
  instruments: MarketInstrumentResponse[];
  loading: boolean;
  getAssetClassBadgeColor: (assetClass: string) => string;
  onView: (item: MarketInstrumentResponse) => void;
  onEdit: (item: MarketInstrumentResponse) => void;
  onDelete: (id: string) => void;
}

export default function MarketInstrumentsTable({
  instruments,
  loading,
  getAssetClassBadgeColor,
  onView,
  onEdit,
  onDelete,
}: MarketInstrumentsTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const colSpanCount = isAdmin ? 7 : 6;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden text-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-xs uppercase text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5 font-semibold tracking-wider">
                Ticker
              </th>
              <th className="px-6 py-3.5 font-semibold tracking-wider">
                Naziv
              </th>
              <th className="px-6 py-3.5 font-semibold tracking-wider">
                Klasa Imovine
              </th>
              <th className="px-6 py-3.5 font-semibold tracking-wider">
                TER (%)
              </th>
              <th className="px-6 py-3.5 font-semibold tracking-wider">
                5Y Prinos
              </th>
              <th className="px-6 py-3.5 font-semibold tracking-wider">
                10Y Prinos
              </th>
              {isAdmin && (
                <th className="px-6 py-3.5 text-right font-semibold tracking-wider">
                  Akcije
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading && instruments.length === 0 ? (
              <tr>
                <td
                  colSpan={colSpanCount}
                  className="px-6 py-8 text-center text-slate-600 font-medium"
                >
                  Učitavanje...
                </td>
              </tr>
            ) : instruments.length === 0 ? (
              <tr>
                <td
                  colSpan={colSpanCount}
                  className="px-6 py-8 text-center text-slate-600 font-medium"
                >
                  Nema unetih instrumenata.
                </td>
              </tr>
            ) : (
              instruments.map((item) => (
                <MarketInstrumentRow
                  key={item.id}
                  item={item}
                  getAssetClassBadgeColor={getAssetClassBadgeColor}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  isAdmin={isAdmin}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
