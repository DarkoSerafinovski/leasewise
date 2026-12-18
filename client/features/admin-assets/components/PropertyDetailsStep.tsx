import React from "react";
import { Maximize2, MapPin, DollarSign, Receipt } from "lucide-react";
import { PropertyDetailsProps, PropertyData } from "../types/asset.types";
import { Input } from "@/components/ui/Input";

export const PropertyDetailsStep: React.FC<PropertyDetailsProps> = ({
  property,
  onChange,
}) => {
  const handlePropertyChange = <K extends keyof PropertyData>(
    field: K,
    value: PropertyData[K],
  ) => {
    onChange("property", {
      ...property,
      [field]: value,
    });
  };

  return (
    <div className="space-y-6 text-slate-900">
      <div className="border-b border-slate-200 pb-2">
        <h2 className="text-lg font-bold text-slate-900">
          2. Detalji nekretnine
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Unesite kvadraturu, zonu lokacije i finansijske parametre nekretnine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Kvadratura (m²)"
          type="number"
          step="0.01"
          placeholder="Npr. 75.5"
          value={property.sq_meters}
          onChange={(e) =>
            handlePropertyChange(
              "sq_meters",
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          icon={Maximize2}
        />

        <Input
          label="Zona lokacije"
          placeholder="Npr. Centar, Zona 1..."
          value={property.location_zone}
          onChange={(e) =>
            handlePropertyChange("location_zone", e.target.value)
          }
          icon={MapPin}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Procenjena mesečna kirija"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={property.estimated_monthly_rent}
          onChange={(e) =>
            handlePropertyChange(
              "estimated_monthly_rent",
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          icon={DollarSign}
        />

        <Input
          label="Godišnji porez na imovinu"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={property.annual_property_tax}
          onChange={(e) =>
            handlePropertyChange(
              "annual_property_tax",
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          icon={Receipt}
        />
      </div>
    </div>
  );
};
