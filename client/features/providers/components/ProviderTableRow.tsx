// app/(leasewise)/admin/providers/_providers-features/components/ProviderTableRow.tsx
import Image from "next/image";
import { Provider } from "../hooks/useProviders";
import { Button } from "@/components/ui/Button";

interface ProviderTableRowProps {
  provider: Provider;
  onEdit: (provider: Provider) => void;
  onDelete: (id: string) => void;
}

export function ProviderTableRow({
  provider,
  onEdit,
  onDelete,
}: ProviderTableRowProps) {
  return (
    <tr className="hover:bg-gray-900/50 transition-colors">
      <td className="p-4">
        {provider.logo_url ? (
          <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-gray-800 bg-slate-950 shrink-0">
            <Image
              src={provider.logo_url}
              alt={provider.name}
              fill
              sizes="36px"
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-gray-700 flex items-center justify-center text-xs font-bold text-gray-300">
            {provider.name.substring(0, 2).toUpperCase()}
          </div>
        )}
      </td>
      <td className="p-4 font-medium text-white">{provider.name}</td>
      <td className="p-4">
        {provider.website ? (
          <a
            href={provider.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:underline text-sm truncate max-w-xs block"
          >
            {provider.website}
          </a>
        ) : (
          <span className="text-gray-600 text-sm">-</span>
        )}
      </td>
      <td className="p-4 text-right">
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(provider)}
            className="text-emerald-400 border-gray-700 hover:border-emerald-600 hover:bg-emerald-950/30"
          >
            Izmeni
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => onDelete(provider.id)}
          >
            Obriši
          </Button>
        </div>
      </td>
    </tr>
  );
}
