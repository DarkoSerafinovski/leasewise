import React from "react";
import { Trash2, Euro, Calendar } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  optionsExcludingOthers,
  ROW_CONTAINER,
  ROW_REMOVE_BUTTON,
  type RowTone,
} from "./rowTone";

interface AssetMaintenanceRowProps {
  index: number;
  typeId: number | string | "";
  frequencyMonths: number | string;
  estimatedCost: number | string;
  selectedTypeIds: ReadonlyArray<number | string | "">;
  types: { id: number; name: string }[];
  currencySymbol: string;
  onTypeChange: (index: number, typeId: number) => void;
  onFrequencyChange: (index: number, raw: string) => void;
  onCostChange: (index: number, raw: string) => void;
  onRemove: (index: number) => void;
  tone?: RowTone;
}

/** Red "tip održavanja + učestalost + trošak" (kreiranje i izmena imovine). */
export const AssetMaintenanceRow: React.FC<AssetMaintenanceRowProps> = ({
  index,
  typeId,
  frequencyMonths,
  estimatedCost,
  selectedTypeIds,
  types,
  currencySymbol,
  onTypeChange,
  onFrequencyChange,
  onCostChange,
  onRemove,
  tone = "light",
}) => {
  const options = optionsExcludingOthers(
    types.map((t) => ({ value: t.id, label: t.name })),
    selectedTypeIds,
    index,
  );

  return (
    <div className={ROW_CONTAINER[tone]}>
      <div className="flex-1 min-w-0">
        <Select
          label={`Tip održavanja #${index + 1}`}
          options={[
            { value: "", label: "Izaberi tip održavanja...", disabled: true },
            ...options,
          ]}
          value={typeId === "" ? "" : String(typeId)}
          onChange={(e) => {
            if (e.target.value !== "") {
              onTypeChange(index, Number(e.target.value));
            }
          }}
        />
      </div>

      <div className="flex-1">
        <Input
          label="Učestalost (meseci)"
          icon={Calendar}
          type="number"
          step="1"
          placeholder="npr. 12"
          value={frequencyMonths}
          onChange={(e) => onFrequencyChange(index, e.target.value)}
        />
      </div>

      <div className="flex-1">
        <Input
          label={`Procenjeni trošak (${currencySymbol || "EUR"})`}
          icon={Euro}
          type="number"
          step="0.01"
          placeholder="0.00"
          value={estimatedCost}
          onChange={(e) => onCostChange(index, e.target.value)}
        />
      </div>

      <div className="flex justify-end lg:pb-0.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => onRemove(index)}
          className={ROW_REMOVE_BUTTON[tone]}
          title="Ukloni održavanje"
        >
          <Trash2 className="h-4 w-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
};
