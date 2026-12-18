import React from "react";
import { Trash2, Euro, Calendar } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface MaintenanceType {
  id: number;
  name: string;
}

interface MaintenanceItem {
  maintenance_type_id: number | "";
  frequency_months: number | "";
  estimated_cost: number | "";
}

interface AssetMaintenanceRowProps {
  item: MaintenanceItem;
  index: number;
  maintenances: MaintenanceItem[];
  types: MaintenanceType[];
  currencySymbol: string;
  onTypeChange: (index: number, newTypeId: number | "") => void;
  onFrequencyChange: (index: number, newFrequency: number | "") => void;
  onCostChange: (index: number, newCost: number | "") => void;
  onRemove: (index: number) => void;
}

export const AssetMaintenanceRow: React.FC<AssetMaintenanceRowProps> = ({
  item,
  index,
  maintenances,
  types,
  currencySymbol,
  onTypeChange,
  onFrequencyChange,
  onCostChange,
  onRemove,
}) => {
  const typeOptions = types.map((type) => {
    const isAlreadySelected = maintenances.some(
      (m, mIndex) => mIndex !== index && m.maintenance_type_id === type.id,
    );
    return {
      value: String(type.id),
      label: type.name,
      disabled: isAlreadySelected,
    };
  });

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-end gap-4 p-4 bg-slate-50/70 border border-slate-200 rounded-2xl relative shadow-2xs text-slate-900">
      <div className="flex-1">
        <Select
          label={`Tip održavanja #${index + 1}`}
          options={[
            {
              value: "",
              label: "Izaberi tip održavanja...",
              disabled: true,
            },
            ...typeOptions,
          ]}
          value={
            item.maintenance_type_id === ""
              ? ""
              : String(item.maintenance_type_id)
          }
          onChange={(e) =>
            onTypeChange(
              index,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
        />
      </div>

      <div className="flex-1">
        <Input
          label="Učestalost (meseci)"
          icon={Calendar}
          type="number"
          step="1"
          placeholder="npr. 12"
          value={item.frequency_months}
          onChange={(e) =>
            onFrequencyChange(
              index,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
        />
      </div>

      <div className="flex-1">
        <Input
          label={`Procenjeni trošak (${currencySymbol || "EUR"})`}
          icon={Euro}
          type="number"
          step="0.01"
          placeholder="0.00"
          value={item.estimated_cost}
          onChange={(e) =>
            onCostChange(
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
          title="Ukloni održavanje"
        >
          <Trash2 className="h-4 w-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
};
