import React from "react";
import { Wrench } from "lucide-react";
import { AssetDetails } from "../../assets-catalog/types/assets";

interface AssetMaintenancesListProps {
  selectedAsset: AssetDetails;
}

export const AssetMaintenancesList: React.FC<AssetMaintenancesListProps> = ({
  selectedAsset,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-slate-900">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Wrench size={18} className="text-amber-600" />
        Planirano održavanje
      </h2>
      {selectedAsset.maintenances && selectedAsset.maintenances.length > 0 ? (
        <div className="space-y-3">
          {selectedAsset.maintenances.map((m) => (
            <div
              key={m.id}
              className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
            >
              <div>
                <h4 className="font-semibold text-sm text-slate-900">
                  {m.maintenanceType.name}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {m.maintenanceType.description}
                </p>
                <span className="text-xs font-medium text-slate-500 mt-1.5 inline-block">
                  Frekvencija: svakih {m.frequency_months} meseci
                </span>
              </div>
              <span className="text-sm font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 shrink-0">
                {Number(m.estimated_cost).toLocaleString()}{" "}
                {selectedAsset.currency}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          Nema unetih planova održavanja.
        </p>
      )}
    </div>
  );
};
