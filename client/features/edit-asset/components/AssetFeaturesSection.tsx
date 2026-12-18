import React from "react";
import {
  AssetDetails,
  AssetFeature,
  Feature,
  FeatureCategory,
} from "../../assets-catalog/types/assets";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AssetFeatureRow } from "./AssetFeatureRow";

interface AssetFeaturesSectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: string, value: AssetFeature[]) => void;
  allAssetFeatures: Feature[];
}

export const AssetFeaturesSection: React.FC<AssetFeaturesSectionProps> = ({
  selectedAsset,
  onChange,
  allAssetFeatures,
}) => {
  const assetFeatures: AssetFeature[] = selectedAsset.assetFeatures || [];
  const currencySymbol = selectedAsset.currency || "EUR";

  const handleAddFeature = () => {
    const selectedIds = assetFeatures.map((f: AssetFeature) =>
      Number(f.feature_id),
    );
    const firstAvailable = allAssetFeatures.find(
      (f: Feature) => !selectedIds.includes(f.id),
    );

    if (!firstAvailable && allAssetFeatures.length > 0) return;

    const targetFeatureId = firstAvailable
      ? firstAvailable.id
      : allAssetFeatures[0]?.id || 0;

    const targetFeatureDefinition = allAssetFeatures.find(
      (f: Feature) => f.id === targetFeatureId,
    );

    const newFeature: AssetFeature = {
      asset_id: String(selectedAsset.id || ""),
      feature_id: targetFeatureId,
      feature: targetFeatureDefinition || {
        id: targetFeatureId,
        name: "",
        category: FeatureCategory.VEHICLE_EQUIPMENT,
      },
      price_impact: "",
    };

    onChange("assetFeatures", [...assetFeatures, newFeature]);
  };

  const handleRemoveFeature = (index: number) => {
    const updated = assetFeatures.filter(
      (_: AssetFeature, i: number) => i !== index,
    );
    onChange("assetFeatures", updated);
  };

  const handleFeatureChange = (index: number, newFeatureId: number) => {
    const updated = [...assetFeatures];
    const targetFeatureDefinition = allAssetFeatures.find(
      (f: Feature) => f.id === newFeatureId,
    );

    updated[index] = {
      ...updated[index],
      feature_id: newFeatureId,
      feature: targetFeatureDefinition || updated[index].feature,
    };

    onChange("assetFeatures", updated);
  };

  const handlePriceChange = (index: number, newPrice: string) => {
    const updated = [...assetFeatures];
    updated[index] = {
      ...updated[index],
      price_impact: newPrice,
    };

    onChange("assetFeatures", updated);
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Karakteristike i dodaci
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Upravljajte dodacima asset-a i njihovim uticajem na cenu.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddFeature}
          disabled={assetFeatures.length >= allAssetFeatures.length}
          className="bg-emerald-600/25 hover:bg-emerald-600/35 text-emerald-400 border-emerald-500/30 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Dodaj karakteristiku
        </Button>
      </div>

      <div className="space-y-4">
        {assetFeatures.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
            Nema dodatih karakteristika. Kliknite na dugme iznad da dodate prvu.
          </div>
        ) : (
          assetFeatures.map((item: AssetFeature, index: number) => (
            <AssetFeatureRow
              key={index}
              item={item}
              index={index}
              assetFeatures={assetFeatures}
              allAssetFeatures={allAssetFeatures}
              currencySymbol={currencySymbol}
              onFeatureChange={handleFeatureChange}
              onPriceChange={handlePriceChange}
              onRemove={handleRemoveFeature}
            />
          ))
        )}
      </div>
    </div>
  );
};
