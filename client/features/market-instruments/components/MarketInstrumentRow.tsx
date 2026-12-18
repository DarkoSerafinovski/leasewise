import { Button } from "@/components/ui/Button";
import { MarketInstrumentResponse } from "../types/Investments";

interface MarketInstrumentRowProps {
  item: MarketInstrumentResponse;
  getAssetClassBadgeColor: (assetClass: string) => string;
  onView: (item: MarketInstrumentResponse) => void;
  onEdit: (item: MarketInstrumentResponse) => void;
  onDelete: (id: string) => void;
  isAdmin?: boolean;
}

export default function MarketInstrumentRow({
  item,
  getAssetClassBadgeColor,
  onView,
  onEdit,
  onDelete,
  isAdmin,
}: MarketInstrumentRowProps) {
  return (
    <tr
      onClick={() => onView(item)}
      className="hover:bg-slate-50 transition-colors cursor-pointer text-slate-700"
    >
      <td className="px-6 py-4 font-semibold text-slate-900">{item.ticker}</td>
      <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getAssetClassBadgeColor(
            item.asset_class,
          )}`}
        >
          {item.asset_class}
        </span>
      </td>
      <td className="px-6 py-4 text-slate-700">{item.expense_ratio_pct}%</td>
      <td className="px-6 py-4 font-semibold text-emerald-700">
        {item.yields?.avg_yield_5y !== undefined
          ? `${item.yields.avg_yield_5y}%`
          : "/"}
      </td>
      <td className="px-6 py-4 font-semibold text-emerald-700">
        {item.yields?.avg_yield_10y !== undefined
          ? `${item.yields.avg_yield_10y}%`
          : "/"}
      </td>
      {isAdmin && (
        <td className="px-4 py-4 text-right space-x-2 whitespace-nowrap">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(item);
            }}
            className="text-cyan-700 hover:text-cyan-800 bg-cyan-50 hover:bg-cyan-100 border-cyan-200 font-semibold"
          >
            Izmeni
          </Button>

          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
            className="text-rose-700 hover:text-rose-800  hover:bg-rose-100 border-rose-200 font-semibold mt-1"
          >
            Obriši
          </Button>
        </td>
      )}
    </tr>
  );
}
