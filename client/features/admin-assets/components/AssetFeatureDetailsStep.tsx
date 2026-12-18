import React, { useEffect } from "react";
import { Plus, Sliders } from "lucide-react";
import { useFeatures } from "../../asset-features/hooks/useFeature";
import { Button } from "@/components/ui/Button";
import { AssetFeatureItem, AssetFeaturesStepProps } from "../types/asset.types";
import { AssetFeatureRow } from "./AssetFeatureRow";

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
    <div className="space-y-6 text-slate-900">
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="pb-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            3. Karakteristike i dodaci
          </h2>
          <p className="text-xs text-slate-600 mt-1">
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
          className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border-emerald-200 hover:border-emerald-600 text-xs font-bold uppercase tracking-wider h-9 px-3 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Dodaj karakteristiku
        </Button>
      </div>

      <div className="space-y-4">
        {assetFeatures.length === 0 ? (
          <div className="text-center p-6 border border-dashed border-slate-300 bg-slate-50 rounded-2xl">
            <Sliders className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Nema dodatih karakteristika.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Kliknite na dugme iznad da dodate prvu.
            </p>
          </div>
        ) : (
          assetFeatures.map((item, index) => (
            <AssetFeatureRow
              key={index}
              item={item}
              index={index}
              assetFeatures={assetFeatures}
              features={features}
              currencySymbol={currency}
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
