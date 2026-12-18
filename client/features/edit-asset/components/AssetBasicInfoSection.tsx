import React from "react";
import { AssetDetails } from "../../assets-catalog/types/assets";
import { Tag, Euro } from "lucide-react";
import { Input } from "@/components/ui/Input";

interface AssetBasicInfoSectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: keyof AssetDetails, value: string | number) => void;
}

export const AssetBasicInfoSection: React.FC<AssetBasicInfoSectionProps> = ({
  selectedAsset,
  onChange,
}) => {
  const isProperty = selectedAsset.asset_type === "property";

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="border-b border-slate-800 pb-2">
        <h2 className="text-xl font-bold text-white">Osnovni podaci</h2>
        <p className="text-sm text-slate-400 mt-1">
          Izmenite osnovne informacije o asset-u.
        </p>
      </div>

      <div
        className={`grid grid-cols-1 ${isProperty ? "md:grid-cols-2" : "md:grid-cols-1"} gap-6`}
      >
        {isProperty && (
          <Input
            label="Naziv"
            icon={Tag}
            type="text"
            value={selectedAsset.name || ""}
            onChange={(e) => onChange("name", e.target.value)}
            placeholder="Unesite naziv..."
          />
        )}
        <Input
          label={`Osnovna cena (${selectedAsset.currency})`}
          icon={Euro}
          type="number"
          value={selectedAsset.base_price ?? ""}
          onChange={(e) => onChange("base_price", e.target.value)}
          placeholder="Unesite osnovnu cenu..."
        />
      </div>
    </div>
  );
};
