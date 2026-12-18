import React from "react";
import { TrendingUp } from "lucide-react";
import { AssetDetails } from "../../assets-catalog/types/assets";

interface AssetMarketCategoryCardProps {
  selectedAsset: AssetDetails;
}

export const AssetMarketCategoryCard: React.FC<
  AssetMarketCategoryCardProps
> = ({ selectedAsset }) => {
  return (
    <>
      {selectedAsset.marketCategory && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-slate-900">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-600" />
            Tržišna kategorija
          </h2>
          <div className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl space-y-3">
            <p className="font-bold text-slate-900">
              {selectedAsset.marketCategory.category_name}
            </p>
            <div className="text-xs space-y-1.5 text-slate-600">
              <div className="flex justify-between gap-2">
                <span>Procenat 1. godine:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {(
                    Number(selectedAsset.marketCategory.year_1_pct) * 100
                  ).toFixed(1)}
                  %
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Godišnji prosek:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {(
                    Number(selectedAsset.marketCategory.annual_avg_pct) * 100
                  ).toFixed(1)}
                  %
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Tip trenda:</span>
                <span
                  className={`font-semibold ${
                    selectedAsset.marketCategory.is_appreciation
                      ? "text-emerald-700"
                      : "text-rose-700"
                  }`}
                >
                  {selectedAsset.marketCategory.is_appreciation
                    ? "Rast vrednosti"
                    : "Amortizacija"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
