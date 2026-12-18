import React from "react";
import { AssetFeature, Feature } from "../../assets-catalog/types/assets";
import { Trash2, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface AssetFeatureRowProps {
  item: AssetFeature;
  index: number;
  assetFeatures: AssetFeature[];
  allAssetFeatures: Feature[];
  currencySymbol: string;
  onFeatureChange: (index: number, newFeatureId: number) => void;
  onPriceChange: (index: number, newPrice: string) => void;
  onRemove: (index: number) => void;
}

export const AssetFeatureRow: React.FC<AssetFeatureRowProps> = ({
  item,
  index,
  assetFeatures,
  allAssetFeatures,
  currencySymbol,
  onFeatureChange,
  onPriceChange,
  onRemove,
}) => {
  const featureOptions = allAssetFeatures.map((feat: Feature) => {
    const isAlreadySelected = assetFeatures.some(
      (af: AssetFeature, afIndex: number) =>
        afIndex !== index && Number(af.feature_id) === feat.id,
    );
    return {
      value: String(feat.id),
      label: feat.name,
      disabled: isAlreadySelected,
    };
  });

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-6 bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 transition-all">
      <div className="flex-2 min-w-0 [&_label]:whitespace-nowrap">
        <Select
          label={`Karakteristika #${index + 1}`}
          options={featureOptions}
          value={String(item.feature_id)}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onFeatureChange(index, Number(e.target.value))
          }
        />
      </div>

      <div className="flex-1 min-w-50">
        <Input
          label={`Uticaj na cenu (${currencySymbol})`}
          icon={Euro}
          type="number"
          step="0.01"
          value={item.price_impact}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onPriceChange(index, e.target.value)
          }
          placeholder="0.00"
        />
      </div>

      <div className="flex justify-end lg:justify-center lg:pt-6">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onRemove(index)}
          className="p-3 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border-slate-800 hover:border-rose-500/30 h-10.5 w-10.5 shrink-0"
          title="Ukloni karakteristiku"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
