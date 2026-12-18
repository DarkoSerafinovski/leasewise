import React from "react";
import { AssetCard } from "./AssetCard";
import { Asset } from "../types/assets";
import { Loader2, AlertCircle, PackageOpen } from "lucide-react";

interface AssetListProps {
  assets: Asset[];
  loading?: boolean;
  error?: string | null;
  onSelectAsset?: (id: string) => void;
}

export function AssetList({
  assets,
  loading = false,
  error = null,
  onSelectAsset,
}: AssetListProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-2xl shadow-2xs text-slate-600">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-600 mb-3" />
        <p className="text-sm font-medium">Učitavanje imovine u toku...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium my-6 shadow-2xs">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p>{error}</p>
      </div>
    );
  }

  if (!assets || assets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-slate-300 rounded-2xl text-slate-600 shadow-2xs">
        <PackageOpen className="w-10 h-10 mb-3 text-slate-400" />
        <p className="text-sm font-semibold text-slate-900">
          Nema pronađenih stavki
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Pokušaj da promeniš filtere ili kriterijume pretrage.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
      {assets.map((asset) => (
        <AssetCard key={asset.id} asset={asset} onSelect={onSelectAsset} />
      ))}
    </div>
  );
}
