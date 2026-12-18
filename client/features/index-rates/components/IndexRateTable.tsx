// IndexRateTable.tsx
import { IndexRate } from "../hooks/useIndexRates";
import { IndexRateTableRow } from "./IndexRateTableRow";

interface IndexRateTableProps {
  rates: IndexRate[];
  onEdit: (rate: IndexRate) => void;
  onDelete: (id: string) => void;
}

export function IndexRateTable({
  rates,
  onEdit,
  onDelete,
}: IndexRateTableProps) {
  return (
    <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0a0f1d] shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-800 text-xs text-gray-400 uppercase tracking-wider">
            <th className="p-4">Naziv stope</th>
            <th className="p-4">Trenutna vrednost</th>
            <th className="p-4">Poslednje ažuriranje</th>
            <th className="p-4 text-center">Akcije</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 text-sm">
          {rates.length === 0 ? (
            <tr>
              <td colSpan={4} className="p-6 text-center text-gray-500">
                Nema unetih referentnih stopa.
              </td>
            </tr>
          ) : (
            rates.map((rate) => (
              <IndexRateTableRow
                key={rate.id}
                rate={rate}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
