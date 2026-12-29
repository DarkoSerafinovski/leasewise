import React, { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { AssetMaintenanceRow } from "@/features/asset-form/components/AssetMaintenanceRow";
import { toNumberOrEmpty } from "@/features/asset-form/components/rowTone";
import { useMaintenanceTypes } from "../../maintenance-types/hooks/useMaintenances";

interface MaintenanceItem {
  maintenance_type_id: number | "";
  frequency_months: number | "";
  estimated_cost: number | "";
}

interface AssetMaintenancesStepProps {
  maintenances: MaintenanceItem[];
  asset_type: "vehicle" | "property" | string;
  currency: string;
  onChange: (field: "maintenances", value: MaintenanceItem[]) => void;
}

export const AssetMaintenancesStep: React.FC<AssetMaintenancesStepProps> = ({
  maintenances,
  asset_type,
  currency,
  onChange,
}) => {
  const { types, fetchTypes, loading } = useMaintenanceTypes();

  useEffect(() => {
    if (asset_type === "vehicle" || asset_type === "property") {
      fetchTypes(asset_type);
    }
  }, [asset_type]);

  if (!asset_type) return null;

  const handleAddMaintenance = () => {
    const selectedIds = maintenances.map((m) => m.maintenance_type_id);
    const firstAvailable = types.find((t) => !selectedIds.includes(t.id));

    if (!firstAvailable && types.length > 0) return;

    const newItem: MaintenanceItem = {
      maintenance_type_id: firstAvailable
        ? firstAvailable.id
        : types[0]?.id || "",
      frequency_months: "",
      estimated_cost: "",
    };

    onChange("maintenances", [...maintenances, newItem]);
  };

  const handleRemoveMaintenance = (index: number) => {
    const updated = maintenances.filter((_, i) => i !== index);
    onChange("maintenances", updated);
  };

  const handleTypeChange = (index: number, newTypeId: number | "") => {
    const updated = [...maintenances];
    updated[index] = {
      ...updated[index],
      maintenance_type_id: newTypeId,
    };
    onChange("maintenances", updated);
  };

  const handleFrequencyChange = (index: number, newFrequency: number | "") => {
    const updated = [...maintenances];
    updated[index] = {
      ...updated[index],
      frequency_months: newFrequency,
    };
    onChange("maintenances", updated);
  };

  const handleCostChange = (index: number, newCost: number | "") => {
    const updated = [...maintenances];
    updated[index] = {
      ...updated[index],
      estimated_cost: newCost,
    };
    onChange("maintenances", updated);
  };

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Održavanje</h2>
          <p className="mt-1 text-subtle">
            Definišite planirano održavanje vozila i troškove.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddMaintenance}
          disabled={
            maintenances.length >= types.length || loading || !asset_type
          }
        >
          Dodaj održavanje
        </Button>
      </div>

      <div className="space-y-4">
        {maintenances.length === 0 ? (
          <div className="border-2 border-border p-6">
            <p className="font-semibold">Nema unetog održavanja.</p>
            <p className="mt-1 text-subtle">
              Kliknite na dugme iznad da dodate prvo.
            </p>
          </div>
        ) : (
          maintenances.map((item, index) => (
            <AssetMaintenanceRow
              key={index}
              index={index}
              typeId={item.maintenance_type_id}
              frequencyMonths={item.frequency_months}
              estimatedCost={item.estimated_cost}
              selectedTypeIds={maintenances.map((m) => m.maintenance_type_id)}
              types={types}
              currencySymbol={currency}
              onTypeChange={handleTypeChange}
              onFrequencyChange={(i, raw) =>
                handleFrequencyChange(i, toNumberOrEmpty(raw))
              }
              onCostChange={(i, raw) =>
                handleCostChange(i, toNumberOrEmpty(raw))
              }
              onRemove={handleRemoveMaintenance}
            />
          ))
        )}
      </div>
    </div>
  );
};
