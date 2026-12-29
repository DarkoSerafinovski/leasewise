import React from "react";
import { Trash2, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  optionsExcludingOthers,
  ROW_CONTAINER,
  ROW_REMOVE_BUTTON,
  type RowTone,
} from "./rowTone";

interface AssetFeatureRowProps {
  index: number;
  featureId: number | string | "";
  priceImpact: number | string;
  /** `feature_id` svih redova (izabrano u drugim redovima je onemogućeno). */
  selectedFeatureIds: ReadonlyArray<number | string | "">;
  features: { id: number; name: string }[];
  currencySymbol: string;
  onFeatureChange: (index: number, featureId: number) => void;
  /** Sirova vrednost polja (prazan string ili broj kao tekst). */
  onPriceChange: (index: number, raw: string) => void;
  onRemove: (index: number) => void;
  tone?: RowTone;
}

/** Red "karakteristika + uticaj na cenu" (kreiranje i izmena imovine). */
export const AssetFeatureRow: React.FC<AssetFeatureRowProps> = ({
  index,
  featureId,
  priceImpact,
  selectedFeatureIds,
  features,
  currencySymbol,
  onFeatureChange,
  onPriceChange,
  onRemove,
  tone = "light",
}) => {
  const options = optionsExcludingOthers(
    features.map((f) => ({ value: f.id, label: f.name })),
    selectedFeatureIds,
    index,
  );

  return (
    <div className={ROW_CONTAINER[tone]}>
      <div className="flex-1 min-w-0">
        <Select
          label={`Oprema #${index + 1}`}
          options={[
            { value: "", label: "Izaberi karakteristiku...", disabled: true },
            ...options,
          ]}
          value={featureId === "" ? "" : String(featureId)}
          onChange={(e) => {
            if (e.target.value !== "") {
              onFeatureChange(index, Number(e.target.value));
            }
          }}
        />
      </div>

      <div className="flex-1">
        <Input
          label={`Uticaj na cenu (${currencySymbol || "EUR"})`}
          icon={Euro}
          type="number"
          step="0.01"
          placeholder="0.00"
          value={priceImpact}
          onChange={(e) => onPriceChange(index, e.target.value)}
        />
      </div>

      <div className="flex justify-end lg:pb-0.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => onRemove(index)}
          className={ROW_REMOVE_BUTTON[tone]}
          title="Ukloni karakteristiku"
        >
          <Trash2 className="h-4 w-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
};
