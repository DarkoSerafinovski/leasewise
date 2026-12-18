import React, { useEffect } from "react";
import { Plus, Wrench } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AssetMaintenanceRow } from "./AssetMaintenanceRow";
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
    <div className="space-y-6 text-slate-900">
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="pb-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            4. Održavanje
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Definišite planirano održavanje imovine i troškove.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddMaintenance}
          disabled={
            maintenances.length >= types.length || loading || !asset_type
          }
          className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border-emerald-200 hover:border-emerald-600 text-xs font-bold uppercase tracking-wider h-9 px-3 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Dodaj održavanje
        </Button>
      </div>

      <div className="space-y-4">
        {maintenances.length === 0 ? (
          <div className="text-center p-6 border border-dashed border-slate-300 bg-slate-50 rounded-2xl">
            <Wrench className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Nema unetog održavanja.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Kliknite na dugme iznad da dodate prvo.
            </p>
          </div>
        ) : (
          maintenances.map((item, index) => (
            <AssetMaintenanceRow
              key={index}
              item={item}
              index={index}
              maintenances={maintenances}
              types={types}
              currencySymbol={currency}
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
