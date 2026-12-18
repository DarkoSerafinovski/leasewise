import React from "react";
import { Maintenance } from "../../assets-catalog/types/assets";
import { MaintenanceType } from "../types/features";
import { Trash2, Clock, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface AssetMaintenanceRowProps {
  item: Maintenance;
  index: number;
  assetMaintenances: Maintenance[];
  allMaintenances: MaintenanceType[];
  currencySymbol: string;
  onTypeChange: (index: number, newTypeId: number) => void;
  onFrequencyChange: (index: number, value: string) => void;
  onCostChange: (index: number, value: string) => void;
  onRemove: (index: number) => void;
}

export const AssetMaintenanceRow: React.FC<AssetMaintenanceRowProps> = ({
  item,
  index,
  assetMaintenances,
  allMaintenances,
  currencySymbol,
  onTypeChange,
  onFrequencyChange,
  onCostChange,
  onRemove,
}) => {
  const maintenanceOptions = allMaintenances.map((mt: MaintenanceType) => {
    const isAlreadySelected = assetMaintenances.some(
      (m: Maintenance, mIndex: number) =>
        mIndex !== index && Number(m.maintenance_type_id) === mt.id,
    );
    return {
      value: String(mt.id),
      label: mt.name,
      disabled: isAlreadySelected,
    };
  });

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-6 bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 transition-all">
      <div className="flex-2 min-w-0 [&_label]:whitespace-nowrap">
        <Select
          label={`Tip održavanja #${index + 1}`}
          options={maintenanceOptions}
          value={String(item.maintenance_type_id)}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onTypeChange(index, Number(e.target.value))
          }
        />
      </div>

      <div className="flex-1 min-w-40">
        <Input
          label="Učestalost (meseci)"
          icon={Clock}
          type="number"
          value={item.frequency_months === 0 ? "" : item.frequency_months}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onFrequencyChange(index, e.target.value)
          }
          placeholder="npr. 12"
        />
      </div>

      <div className="flex-1 min-w-45">
        <Input
          label={`Trošak (${currencySymbol})`}
          icon={Euro}
          type="number"
          step="0.01"
          value={item.estimated_cost}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onCostChange(index, e.target.value)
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
          title="Ukloni stavku"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
