import React from "react";
import { Car, Calendar } from "lucide-react";
import {
  VehicleDetailsProps,
  FuelType,
  VehicleData,
} from "../types/asset.types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { BodyTypePicker } from "@/features/assets-catalog/components/BodyTypePicker";

export const VehicleDetailsStep: React.FC<VehicleDetailsProps> = ({
  vehicle,
  onChange,
}) => {
  const handleVehicleChange = <K extends keyof VehicleData>(
    field: K,
    value: VehicleData[K],
  ) => {
    onChange("vehicle", {
      ...vehicle,
      [field]: value,
    });
  };
  const fuelTypeOptions = [
    { value: "", label: "Izaberi tip goriva...", disabled: true },
    { value: "petrol", label: "Benzin" },
    { value: "diesel", label: "Dizel" },
    { value: "electric", label: "Električni" },
    { value: "hybrid", label: "Hibrid" },
  ];

  return (
    <div className="space-y-6 text-foreground">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Detalji vozila
        </h2>
        <p className="mt-1 text-subtle">
          Unesite tehničke specifikacije i podatke o vozilu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Marka vozila"
          placeholder="Npr. Audi, BMW..."
          value={vehicle.make}
          onChange={(e) => handleVehicleChange("make", e.target.value)}
          icon={Car}
        />

        <Input
          label="Model vozila"
          placeholder="Npr. A4, RS7, X5..."
          value={vehicle.model}
          onChange={(e) => handleVehicleChange("model", e.target.value)}
          icon={Car}
        />
      </div>

      {/* Godina proizvodnje i Tip goriva u grid-u */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Godina proizvodnje"
          type="number"
          placeholder="Npr. 2022"
          value={vehicle.production_year}
          onChange={(e) =>
            handleVehicleChange(
              "production_year",
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          icon={Calendar}
        />

        <Select
          label="Tip goriva"
          options={fuelTypeOptions}
          value={vehicle.fuel_type}
          onChange={(e) =>
            handleVehicleChange("fuel_type", e.target.value as FuelType)
          }
        />
      </div>

      <BodyTypePicker
        legend="Karoserija"
        selected={vehicle.body_type ? [vehicle.body_type] : []}
        onChange={([bodyType]) => handleVehicleChange("body_type", bodyType)}
      />
    </div>
  );
};
