import React from "react";
import { AssetDetails } from "../../assets-catalog/types/assets";
import { Car, Calendar } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export enum FuelType {
  PETROL = "petrol",
  DIESEL = "diesel",
  ELECTRIC = "electric",
  HYBRID = "hybrid",
}

interface VehicleDetailsSectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: string, value: string | number) => void;
}

export const VehicleDetailsSection: React.FC<VehicleDetailsSectionProps> = ({
  selectedAsset,
  onChange,
}) => {
  const fuelOptions = [
    { value: "", label: "Izaberite tip goriva...", disabled: true },
    { value: FuelType.PETROL, label: "Benzin (Petrol)" },
    { value: FuelType.DIESEL, label: "Dizel (Diesel)" },
    { value: FuelType.ELECTRIC, label: "Električni (Electric)" },
    { value: FuelType.HYBRID, label: "Hibrid (Hybrid)" },
  ];

  const vehicle = selectedAsset.vehicle;

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="border-b border-slate-800 pb-2">
        <h2 className="text-xl font-bold text-white">Detalji vozila</h2>
        <p className="text-sm text-slate-400 mt-1">
          Izmenite specifične karakteristike i podatke o vozilu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Proizvođač (Make)"
          icon={Car}
          type="text"
          value={vehicle?.make || ""}
          onChange={(e) => onChange("vehicle.make", e.target.value)}
          placeholder="npr. Audi, BMW..."
        />

        <Input
          label="Model"
          icon={Car}
          type="text"
          value={vehicle?.model || ""}
          onChange={(e) => onChange("vehicle.model", e.target.value)}
          placeholder="npr. RS5, A4..."
        />

        <Input
          label="Godina proizvodnje"
          icon={Calendar}
          type="number"
          value={vehicle?.production_year ?? ""}
          onChange={(e) => onChange("vehicle.production_year", e.target.value)}
          placeholder="npr. 2022"
        />

        <Select
          label="Tip goriva"
          options={fuelOptions}
          value={vehicle?.fuel_type || ""}
          onChange={(e) =>
            onChange("vehicle.fuel_type", e.target.value as FuelType)
          }
        />
      </div>
    </div>
  );
};
