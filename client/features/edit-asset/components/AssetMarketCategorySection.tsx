import React from "react";
import { Select } from "@/components/ui/Select";
import {
  AssetDetails,
  MarketCategory,
} from "../../assets-catalog/types/assets";
import { formatPercent } from "@/lib/format";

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
    <div className="space-y-6 border-t-2 border-foreground pt-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Tržišna kategorija i kretanje vrednosti
        </h2>
        <p className="mt-1 text-subtle">
          Izaberite tržišnu kategoriju koja određuje godišnju stopu promene
          vrednosti vozila.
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
          <p className="font-semibold">
            Nema tržišnih kategorija za ovu vrstu imovine.
          </p>
        )}

        {selectedCategoryDetails && (
          <p>
            {selectedCategoryDetails.is_appreciation ? "Rast" : "Pad"} prve
            godine:{" "}
            <strong>
              {formatPercent(Number(selectedCategoryDetails.year_1_pct) * 100)}
            </strong>
            , zatim prosečno{" "}
            <strong>
              {formatPercent(
                Number(selectedCategoryDetails.annual_avg_pct) * 100,
              )}
            </strong>{" "}
            godišnje.
          </p>
        )}
      </div>
    </div>
  );
};
