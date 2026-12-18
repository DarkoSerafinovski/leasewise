import React, { useState } from "react";
import { AssetType, GetAssetsFilterParams } from "../types/assets";
import { AssetFilterHeader } from "./AssetFilterHeader";
import { AssetFilterAdvanced } from "./AssetFilterAdvanced";

interface AssetFilterBarProps {
  filters: GetAssetsFilterParams;
  onFilterChange: <K extends keyof GetAssetsFilterParams>(
    key: K,
    value: GetAssetsFilterParams[K],
  ) => void;
  onReset: (category: AssetType | undefined) => void;
}

export const AssetFilterBar: React.FC<AssetFilterBarProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [assetCategory, setAssetCategory] = useState<AssetType | undefined>(
    undefined,
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm space-y-4 text-slate-900">
      <AssetFilterHeader
        minPrice={filters.minPrice}
        maxPrice={filters.maxPrice}
        onPriceChange={(min, max) => {
          onFilterChange("minPrice", min);
          onFilterChange("maxPrice", max);
        }}
        assetCategory={assetCategory}
        onCategoryChange={(category: AssetType | undefined) => {
          setAssetCategory(category);
          onReset(category);
        }}
        showAdvanced={showAdvanced}
        onToggleAdvanced={() => setShowAdvanced(!showAdvanced)}
        onReset={() => {
          onReset(undefined);
          setAssetCategory(undefined);
          onFilterChange("type", undefined);
        }}
      />

      {showAdvanced && (
        <AssetFilterAdvanced
          filters={filters}
          assetCategory={assetCategory}
          onFilterChange={onFilterChange}
        />
      )}
    </div>
  );
};
