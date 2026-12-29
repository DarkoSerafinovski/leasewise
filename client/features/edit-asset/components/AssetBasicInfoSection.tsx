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
    <div className="space-y-6 border-t-2 border-foreground pt-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Osnovni podaci
        </h2>
        <p className="mt-1 text-subtle">Izmenite osnovne podatke o vozilu.</p>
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
