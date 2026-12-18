import React from "react";
import { Trash2, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AssetFeatureItem } from "../types/asset.types";

interface Feature {
  id: number;
  name: string;
}

interface AssetFeatureRowProps {
  item: AssetFeatureItem;
  index: number;
  assetFeatures: AssetFeatureItem[];
  features: Feature[];
  currencySymbol: string;
  onFeatureChange: (index: number, newFeatureId: number | "") => void;
  onPriceChange: (index: number, newPrice: number | "") => void;
  onRemove: (index: number) => void;
}

export const AssetFeatureRow: React.FC<AssetFeatureRowProps> = ({
  item,
  index,
  assetFeatures,
  features,
  currencySymbol,
  onFeatureChange,
  onPriceChange,
  onRemove,
}) => {
  const featureOptions = features.map((feat) => {
    const isAlreadySelected = assetFeatures.some(
      (af, afIndex) => afIndex !== index && af.feature_id === feat.id,
    );
    return {
      value: String(feat.id),
      label: feat.name,
      disabled: isAlreadySelected,
    };
  });

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-end gap-4 p-4 bg-slate-50/70 border border-slate-200 rounded-2xl relative shadow-2xs text-slate-900">
      <div className="flex-1">
        <Select
          label={`Karakteristika #${index + 1}`}
          options={[
            {
              value: "",
              label: "Izaberi karakteristiku...",
              disabled: true,
            },
            ...featureOptions,
          ]}
          value={item.feature_id === "" ? "" : String(item.feature_id)}
          onChange={(e) =>
            onFeatureChange(
              index,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
        />
      </div>

      <div className="flex-1">
        <Input
          label={`Uticaj na cenu (${currencySymbol || "EUR"})`}
          icon={Euro}
          type="number"
          step="0.01"
          placeholder="0.00"
          value={item.price_impact}
          onChange={(e) =>
            onPriceChange(
              index,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
        />
      </div>

      <div className="flex justify-end lg:pb-0.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => onRemove(index)}
          className="h-11 w-11 p-0 shrink-0 bg-white hover:bg-rose-50 border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-700 transition-colors"
          title="Ukloni karakteristiku"
        >
          <Trash2 className="h-4 w-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
};
