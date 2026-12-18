import React from "react";
import { SlidersHorizontal, RotateCcw, DollarSign } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AssetType } from "../types/assets";

interface AssetFilterHeaderProps {
  minPrice?: number;
  maxPrice?: number;
  onPriceChange: (min: number | undefined, max: number | undefined) => void;
  assetCategory: AssetType | undefined;

  onCategoryChange: (category: AssetType | undefined) => void;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
  onReset: () => void;
}

export const AssetFilterHeader: React.FC<AssetFilterHeaderProps> = ({
  minPrice,
  maxPrice,
  onPriceChange,
  assetCategory,

  onCategoryChange,
  showAdvanced,
  onToggleAdvanced,
  onReset,
}) => {
  return (
    <div className="flex flex-col md:flex-row items-center gap-3 justify-between text-slate-900">
      <div className="w-full md:w-85 flex items-center gap-2">
        <Input
          label=""
          icon={DollarSign}
          type="number"
          placeholder="Min cena"
          value={minPrice ?? ""}
          onChange={(e) =>
            onPriceChange(
              e.target.value !== "" ? Number(e.target.value) : undefined,
              maxPrice,
            )
          }
          className="py-2 text-xs"
        />
        <Input
          label=""
          icon={DollarSign}
          type="number"
          placeholder="Max cena"
          value={maxPrice ?? ""}
          onChange={(e) =>
            onPriceChange(
              minPrice,
              e.target.value !== "" ? Number(e.target.value) : undefined,
            )
          }
          className="py-2 text-xs"
        />
      </div>

      <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 p-1 rounded-xl w-full md:w-auto">
        <button
          type="button"
          onClick={() => onCategoryChange(undefined)}
          className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            assetCategory === undefined
              ? "bg-white text-cyan-700 border border-cyan-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900 border border-transparent"
          }`}
        >
          Sve
        </button>
        <button
          type="button"
          onClick={() => onCategoryChange(AssetType.PROPERTY)}
          className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            assetCategory === AssetType.PROPERTY
              ? "bg-white text-cyan-700 border border-cyan-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900 border border-transparent"
          }`}
        >
          Nekretnine
        </button>
        <button
          type="button"
          onClick={() => onCategoryChange(AssetType.VEHICLE)}
          className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            assetCategory === AssetType.VEHICLE
              ? "bg-white text-purple-700 border border-purple-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900 border border-transparent"
          }`}
        >
          Vozila
        </button>
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
        <Button
          variant={showAdvanced ? "primary" : "secondary"}
          onClick={onToggleAdvanced}
          className={`w-auto! py-2! px-3! text-xs! font-semibold! rounded-xl! shadow-2xs! hover:scale-100 cursor-pointer ${
            showAdvanced
              ? "bg-cyan-50! border! border-cyan-200! text-cyan-700! hover:bg-cyan-100!"
              : "bg-white! border! border-slate-200! text-slate-700! hover:text-slate-900! hover:bg-slate-50!"
          }`}
        >
          <SlidersHorizontal size={14} />
          <span>Filteri</span>
        </Button>

        <Button
          variant="secondary"
          onClick={() => {
            onReset();
            onCategoryChange(undefined);
          }}
          title="Resetuj filtere"
          className="w-auto! p-2! bg-white! border! border-slate-200! text-slate-600! hover:text-slate-900! hover:bg-slate-50! rounded-xl! shadow-2xs! hover:scale-100 cursor-pointer"
        >
          <RotateCcw size={14} />
        </Button>
      </div>
    </div>
  );
};
