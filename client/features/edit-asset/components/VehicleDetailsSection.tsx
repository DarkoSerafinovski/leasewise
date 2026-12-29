import React from "react";
import { AssetDetails } from "../../assets-catalog/types/assets";
import { Car, Calendar } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { BodyTypePicker } from "@/features/assets-catalog/components/BodyTypePicker";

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
    { value: FuelType.PETROL, label: "Benzin" },
    { value: FuelType.DIESEL, label: "Dizel" },
    { value: FuelType.ELECTRIC, label: "Električni" },
    { value: FuelType.HYBRID, label: "Hibrid" },
  ];

  const vehicle = selectedAsset.vehicle;

  return (
    <div className="space-y-6 border-t-2 border-foreground pt-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Detalji vozila
        </h2>
        <p className="mt-1 text-subtle">
          Izmenite specifične karakteristike i podatke o vozilu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Proizvođač"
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

      <BodyTypePicker
        legend="Karoserija"
        selected={vehicle ? [vehicle.body_type] : []}
        onChange={([bodyType]) => onChange("vehicle.body_type", bodyType)}
      />
    </div>
  );
};
