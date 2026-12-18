// components/admin/IndexRateTableRow.tsx
import { Button } from "@/components/ui/Button";
import { IndexRate } from "../hooks/useIndexRates";

interface IndexRateTableRowProps {
  rate: IndexRate;
  onEdit: (rate: IndexRate) => void;
  onDelete: (id: string) => void;
}

export function IndexRateTableRow({
  rate,
  onEdit,
  onDelete,
}: IndexRateTableRowProps) {
  return (
    <tr className="border-b border-gray-800 hover:bg-gray-900/50 transition-colors">
      <td className="p-4 font-medium text-white">{rate.name}</td>
      <td className="p-4 font-semibold text-emerald-400">
        {rate.current_value}%
      </td>
      <td className="p-4 text-gray-400">
        {new Date(rate.last_updated).toLocaleString("sr-RS")}
      </td>
      <td className="p-4 text-right">
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(rate)}
            className="text-emerald-400 border-gray-700 hover:border-emerald-600 hover:bg-emerald-950/30"
          >
            Izmeni
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(rate.id)}>
            Obriši
          </Button>
        </div>
      </td>
    </tr>
  );
}
