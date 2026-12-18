import { Provider } from "../hooks/useProviders";
import { ProviderTableRow } from "./ProviderTableRow";

interface ProviderTableProps {
  providers: Provider[];
  onEdit: (provider: Provider) => void;
  onDelete: (id: string) => void;
}

export function ProviderTable({
  providers,
  onEdit,
  onDelete,
}: ProviderTableProps) {
  if (providers.length === 0) {
    return (
      <div className="text-center py-12 bg-[#0a0f1d] border border-gray-800 rounded-2xl text-gray-400">
        Nema kreiranih provajdera.
      </div>
    );
  }

  return (
    <div className="bg-[#0a0f1d] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-800 bg-slate-950/50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <th className="p-4">Logo</th>
              <th className="p-4">Naziv</th>
              <th className="p-4">Website</th>
              <th className="p-4 text-center">Akcije</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {providers.map((provider) => (
              <ProviderTableRow
                key={provider.id}
                provider={provider}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
