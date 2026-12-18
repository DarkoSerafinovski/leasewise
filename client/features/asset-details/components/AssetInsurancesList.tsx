import React from "react";
import { Shield } from "lucide-react";
import { AssetDetails } from "../../assets-catalog/types/assets";

interface AssetInsurancesListProps {
  selectedAsset: AssetDetails;
}

export const AssetInsurancesList: React.FC<AssetInsurancesListProps> = ({
  selectedAsset,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-slate-900">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Shield size={18} className="text-indigo-600" />
        Osiguranje
      </h2>
      {selectedAsset.insurances && selectedAsset.insurances.length > 0 ? (
        <div className="space-y-3">
          {selectedAsset.insurances.map((ins) => (
            <div
              key={ins.id}
              className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-sm font-semibold text-slate-900 block capitalize">
                  {ins.insurance_type.replace(/_/g, " ").toLowerCase()}
                </span>
                <span className="text-xs font-medium text-slate-500 block mt-0.5">
                  Godišnja premija
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200 shrink-0">
                {Number(ins.annual_premium).toLocaleString()}{" "}
                <span className="font-semibold text-indigo-600">
                  {selectedAsset.currency}
                </span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl text-center">
          <p className="text-xs font-medium text-slate-500">
            Nema aktivnih polisa osiguranja za ovu imovinu.
          </p>
        </div>
      )}
    </div>
  );
};
