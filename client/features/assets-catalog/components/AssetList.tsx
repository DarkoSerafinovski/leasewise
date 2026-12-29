import type { Asset } from "../types/assets";
import { AssetCard } from "./AssetCard";

interface AssetListProps {
  assets: Asset[];
  isLoading: boolean;
}

export function AssetList({ assets, isLoading }: AssetListProps) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy={isLoading}
    >
      {isLoading
        ? Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-88 animate-pulse bg-muted" />
          ))
        : assets.map((asset) => <AssetCard key={asset.id} asset={asset} />)}
    </div>
  );
}
