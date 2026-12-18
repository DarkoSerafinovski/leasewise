import React from "react";
import { AssetDetails } from "../../assets-catalog/types/assets";
import { Maximize2, MapPin, DollarSign, Receipt } from "lucide-react";
import { Input } from "@/components/ui/Input";

interface PropertyDetailsSectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: string, value: string | number) => void;
}

export const PropertyDetailsSection: React.FC<PropertyDetailsSectionProps> = ({
  selectedAsset,
  onChange,
}) => {
  const property = selectedAsset.property;
  const currencySymbol = selectedAsset.currency || "EUR";

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white">Detalji nekretnine</h2>
        <p className="text-sm text-slate-400 mt-1">
          Izmenite specifične karakteristike, kvadraturu i finansijske parametre
          nekretnine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Kvadratura (m²)"
          icon={Maximize2}
          type="number"
          step="0.01"
          value={property?.sq_meters ?? ""}
          onChange={(e) => onChange("property.sq_meters", e.target.value)}
          placeholder="npr. 75.5"
        />

        <Input
          label="Lokacijska zona"
          icon={MapPin}
          type="text"
          value={property?.location_zone || ""}
          onChange={(e) => onChange("property.location_zone", e.target.value)}
          placeholder="npr. Centar, Vračar..."
        />

        <Input
          label={`Procenjena mesečna kirija (${currencySymbol})`}
          icon={DollarSign}
          type="number"
          step="0.01"
          value={property?.estimated_monthly_rent ?? ""}
          onChange={(e) =>
            onChange("property.estimated_monthly_rent", e.target.value)
          }
          placeholder="npr. 650"
        />

        <Input
          label={`Godišnji porez (${currencySymbol})`}
          icon={Receipt}
          type="number"
          step="0.01"
          value={property?.annual_property_tax ?? ""}
          onChange={(e) =>
            onChange("property.annual_property_tax", e.target.value)
          }
          placeholder="npr. 400"
        />
      </div>
    </div>
  );
};
