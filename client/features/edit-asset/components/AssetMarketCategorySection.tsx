import React from "react";
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Select } from "@/components/ui/Select";
import {
  AssetDetails,
  MarketCategory,
} from "../../assets-catalog/types/assets";

interface AssetMarketCategorySectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: string, value: number | string) => void;
  availableMarketCategories: MarketCategory[];
}

export const AssetMarketCategorySection: React.FC<
  AssetMarketCategorySectionProps
> = ({ selectedAsset, onChange, availableMarketCategories }) => {
  const assetType = selectedAsset.asset_type || "";
  const marketCategoryId = selectedAsset.market_category_id ?? "";

  const filteredCategories = availableMarketCategories.filter(
    (cat: MarketCategory) => cat.category === assetType,
  );

  const selectedCategoryDetails = filteredCategories.find(
    (cat: MarketCategory) => Number(cat.id) === Number(marketCategoryId),
  );

  const marketOptions = [
    { value: "", label: "Izaberite tržišnu kategoriju...", disabled: true },
    ...filteredCategories.map((cat: MarketCategory) => ({
      value: String(cat.id),
      label: cat.category_name,
    })),
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="border-b border-slate-800 pb-2">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          Tržišna kategorija i kretanje vrednosti
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Izaberite tržišnu kategoriju koja određuje godišnju stopu promene
          vrednosti asset-a.
        </p>
      </div>

      <div className="space-y-6">
        <Select
          label="Tržišna kategorija"
          options={marketOptions}
          value={String(marketCategoryId)}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onChange("market_category_id", Number(e.target.value))
          }
        />

        {filteredCategories.length === 0 && (
          <div className="flex items-center gap-2 text-amber-400/90 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Nema dostupnih tržišnih kategorija za izabrani tip asset-a.
            </span>
          </div>
        )}

        {selectedCategoryDetails && (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`p-2.5 rounded-xl border ${
                  selectedCategoryDetails.is_appreciation
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : "bg-amber-500/10 border-amber-500/20 text-amber-400"
                }`}
              >
                {selectedCategoryDetails.is_appreciation ? (
                  <TrendingUp className="h-5 w-5" />
                ) : (
                  <TrendingDown className="h-5 w-5" />
                )}
              </div>
              <div>
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                  {selectedCategoryDetails.is_appreciation
                    ? "Rast vrednosti (Appreciation)"
                    : "Deprecijacija"}
                </span>
                <p className="text-sm font-semibold text-white mt-0.5">
                  {selectedCategoryDetails.category_name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">1. godina:</span>
                <span className="font-bold text-slate-200">
                  {(Number(selectedCategoryDetails.year_1_pct) * 100).toFixed(
                    1,
                  )}
                  %
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">
                  Prosek (godišnje):
                </span>
                <span className="font-bold text-slate-200">
                  {(
                    Number(selectedCategoryDetails.annual_avg_pct) * 100
                  ).toFixed(1)}
                  %
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
