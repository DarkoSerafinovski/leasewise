import React from "react";
import {
  AssetDetails,
  AssetFeature,
  Feature,
  FeatureCategory,
} from "../../assets-catalog/types/assets";
import { Button } from "@/components/ui/Button";
import { AssetFeatureRow } from "@/features/asset-form/components/AssetFeatureRow";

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
    <div className="space-y-6 border-t-2 border-foreground pt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Oprema</h2>
          <p className="mt-1 text-subtle">
            Upravljajte opremom vozila i njihovim uticajem na cenu.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddFeature}
          disabled={assetFeatures.length >= allAssetFeatures.length}
        >
          Dodajte opremu
        </Button>
      </div>

      <div className="space-y-4">
        {assetFeatures.length === 0 ? (
          <div className="border-2 border-border p-6">
            Vozilo nema dodatu opremu.
          </div>
        ) : (
          assetFeatures.map((item: AssetFeature, index: number) => (
            <AssetFeatureRow
              key={index}
              tone="dark"
              index={index}
              featureId={item.feature_id}
              priceImpact={item.price_impact}
              selectedFeatureIds={assetFeatures.map((f) => f.feature_id)}
              features={allAssetFeatures}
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
