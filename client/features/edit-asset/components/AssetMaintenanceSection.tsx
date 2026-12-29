import React from "react";
import { Button } from "@/components/ui/Button";
import { AssetMaintenanceRow } from "@/features/asset-form/components/AssetMaintenanceRow";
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
    <div className="space-y-6 border-t-2 border-foreground pt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Plan održavanja
          </h2>
          <p className="mt-1 text-subtle">
            Upravljajte planiranim aktivnostima održavanja i troškovima.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddMaintenance}
          disabled={assetMaintenances.length >= allMaintenances.length}
        >
          Dodaj održavanje
        </Button>
      </div>

      <div className="space-y-4">
        {assetMaintenances.length === 0 ? (
          <div className="border-2 border-border p-6">
            Nema unetih planova održavanja. Kliknite na dugme iznad da dodate
            novi.
          </div>
        ) : (
          assetMaintenances.map((item: Maintenance, index: number) => (
            <AssetMaintenanceRow
              key={item.id || index}
              tone="dark"
              index={index}
              typeId={item.maintenance_type_id}
              frequencyMonths={
                item.frequency_months === 0 ? "" : item.frequency_months
              }
              estimatedCost={item.estimated_cost}
              selectedTypeIds={assetMaintenances.map(
                (m) => m.maintenance_type_id,
              )}
              types={allMaintenances}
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
