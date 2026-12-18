import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AssetMaintenanceRow } from "./AssetMaintenanceRow";
import { AssetDetails, Maintenance } from "../../assets-catalog/types/assets";
import { MaintenanceType } from "../types/features";

interface AssetMaintenanceSectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: string, value: Maintenance[]) => void;
  allMaintenances: MaintenanceType[];
}

export const AssetMaintenanceSection: React.FC<
  AssetMaintenanceSectionProps
> = ({ selectedAsset, onChange, allMaintenances }) => {
  const assetMaintenances: Maintenance[] = selectedAsset.maintenances || [];
  const currencySymbol = selectedAsset.currency || "EUR";

  const handleAddMaintenance = () => {
    const selectedIds = assetMaintenances.map((m: Maintenance) =>
      Number(m.maintenance_type_id),
    );
    const firstAvailable = allMaintenances.find(
      (m: MaintenanceType) => !selectedIds.includes(m.id),
    );

    if (!firstAvailable && allMaintenances.length > 0) return;

    const targetTypeId = firstAvailable
      ? firstAvailable.id
      : allMaintenances[0]?.id || 0;

    const targetTypeDefinition = allMaintenances.find(
      (m: MaintenanceType) => m.id === targetTypeId,
    );

    const newMaintenance: Maintenance = {
      id: `temp-${Date.now()}`,
      asset_id: String(selectedAsset.id || ""),
      maintenance_type_id: targetTypeId,
      maintenanceType: targetTypeDefinition || {
        id: targetTypeId,
        name: "",
        target_type: "",
        description: "",
      },
      frequency_months: 12,
      estimated_cost: "",
    };

    onChange("maintenances", [...assetMaintenances, newMaintenance]);
  };

  const handleRemoveMaintenance = (index: number) => {
    const updated = assetMaintenances.filter(
      (_: Maintenance, i: number) => i !== index,
    );
    onChange("maintenances", updated);
  };

  const handleTypeChange = (index: number, newTypeId: number) => {
    const updated = [...assetMaintenances];
    const targetTypeDefinition = allMaintenances.find(
      (m: MaintenanceType) => m.id === newTypeId,
    );

    updated[index] = {
      ...updated[index],
      maintenance_type_id: newTypeId,
      maintenanceType: targetTypeDefinition || updated[index].maintenanceType,
    };

    onChange("maintenances", updated);
  };

  const handleFrequencyChange = (index: number, value: string) => {
    const updated = [...assetMaintenances];
    const numericValue = value === "" ? 0 : Number(value);
    updated[index] = {
      ...updated[index],
      frequency_months: numericValue,
    };
    onChange("maintenances", updated);
  };

  const handleCostChange = (index: number, value: string) => {
    const updated = [...assetMaintenances];
    updated[index] = {
      ...updated[index],
      estimated_cost: value,
    };
    onChange("maintenances", updated);
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Plan održavanja
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Upravljajte planiranim aktivnostima održavanja i troškovima.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddMaintenance}
          disabled={assetMaintenances.length >= allMaintenances.length}
          className="bg-emerald-600/25 hover:bg-emerald-600/35 text-emerald-400 border-emerald-500/30 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Dodaj održavanje
        </Button>
      </div>

      <div className="space-y-4">
        {assetMaintenances.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
            Nema unetih planova održavanja. Kliknite na dugme iznad da dodate
            novi.
          </div>
        ) : (
          assetMaintenances.map((item: Maintenance, index: number) => (
            <AssetMaintenanceRow
              key={item.id || index}
              item={item}
              index={index}
              assetMaintenances={assetMaintenances}
              allMaintenances={allMaintenances}
              currencySymbol={currencySymbol}
              onTypeChange={handleTypeChange}
              onFrequencyChange={handleFrequencyChange}
              onCostChange={handleCostChange}
              onRemove={handleRemoveMaintenance}
            />
          ))
        )}
      </div>
    </div>
  );
};
