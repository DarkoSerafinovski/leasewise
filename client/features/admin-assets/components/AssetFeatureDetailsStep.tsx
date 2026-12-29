import React, { useEffect } from "react";
import { useFeatures } from "../../asset-features/hooks/useFeature";
import { Button } from "@/components/ui/Button";
import { AssetFeatureItem, AssetFeaturesStepProps } from "../types/asset.types";
import { AssetFeatureRow } from "@/features/asset-form/components/AssetFeatureRow";
import { toNumberOrEmpty } from "@/features/asset-form/components/rowTone";

export const AssetFeaturesStep: React.FC<AssetFeaturesStepProps> = ({
  assetFeatures,
  asset_type,
  currency,
  onChange,
}) => {
  const { features, fetchFeatures, loading } = useFeatures();

  useEffect(() => {
    if (asset_type) {
      const type =
        asset_type === "vehicle" ? "vehicle_equipment" : "property_feature";
      fetchFeatures(type);
    }
  }, [asset_type]);

  const handleAddFeature = () => {
    const selectedIds = assetFeatures.map((f) => f.feature_id);
    const firstAvailable = features.find((f) => !selectedIds.includes(f.id));

    if (!firstAvailable && features.length > 0) return;

    const newFeature: AssetFeatureItem = {
      feature_id: firstAvailable ? firstAvailable.id : features[0]?.id || "",
      price_impact: "",
    };

    onChange("assetFeatures", [...assetFeatures, newFeature]);
  };

  const handleRemoveFeature = (index: number) => {
    const updated = assetFeatures.filter((_, i) => i !== index);
    onChange("assetFeatures", updated);
  };

  const handleFeatureChange = (index: number, newFeatureId: number | "") => {
    const updated = [...assetFeatures];
    updated[index] = {
      ...updated[index],
      feature_id: newFeatureId,
    };
    onChange("assetFeatures", updated);
  };

  const handlePriceChange = (index: number, newPrice: number | "") => {
    const updated = [...assetFeatures];
    updated[index] = {
      ...updated[index],
      price_impact: newPrice,
    };
    onChange("assetFeatures", updated);
  };

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Karakteristike i dodaci
          </h2>
          <p className="mt-1 text-subtle">
            Izaberite dodatke i definišite njihov uticaj na cenu.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddFeature}
          disabled={
            assetFeatures.length >= features.length || loading || !asset_type
          }
        >
          Dodaj karakteristiku
        </Button>
      </div>

      <div className="space-y-4">
        {assetFeatures.length === 0 ? (
          <div className="border-2 border-border p-6">
            <p className="font-semibold">Nema dodatih karakteristika.</p>
            <p className="mt-1 text-subtle">
              Kliknite na dugme iznad da dodate prvu.
            </p>
          </div>
        ) : (
          assetFeatures.map((item, index) => (
            <AssetFeatureRow
              key={index}
              index={index}
              featureId={item.feature_id}
              priceImpact={item.price_impact}
              selectedFeatureIds={assetFeatures.map((f) => f.feature_id)}
              features={features}
              currencySymbol={currency}
              onFeatureChange={handleFeatureChange}
              onPriceChange={(i, raw) =>
                handlePriceChange(i, toNumberOrEmpty(raw))
              }
              onRemove={handleRemoveFeature}
            />
          ))
        )}
      </div>
    </div>
  );
};
