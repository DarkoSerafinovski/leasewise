import React, { useState } from "react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import {
  MapPin,
  Maximize2,
  Car,
  Calendar,
  Euro,
  ChevronDown,
} from "lucide-react";
import { AssetType, FuelType, GetAssetsFilterParams } from "../types/assets";

interface AssetFilterAdvancedProps {
  filters: GetAssetsFilterParams;
  assetCategory: AssetType | undefined;
  onFilterChange: <K extends keyof GetAssetsFilterParams>(
    key: K,
    value: GetAssetsFilterParams[K],
  ) => void;
}

export const AssetFilterAdvanced: React.FC<AssetFilterAdvancedProps> = ({
  filters,
  assetCategory,
  onFilterChange,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fadeIn text-foreground">
      {assetCategory === "property" && (
        <>
          <Input
            label="Min. kvadratura (m²)"
            icon={Maximize2}
            type="number"
            placeholder="0"
            min={0}
            value={filters.minSqMeters || ""}
            onChange={(e) =>
              onFilterChange(
                "minSqMeters",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Max. kvadratura (m²)"
            icon={Maximize2}
            type="number"
            placeholder="0"
            min={0}
            value={filters.maxSqMeters || ""}
            onChange={(e) =>
              onFilterChange(
                "maxSqMeters",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Lokacijska zona"
            icon={MapPin}
            type="text"
            placeholder="Unesi zonu..."
            value={filters.locationZone || ""}
            onChange={(e) =>
              onFilterChange("locationZone", e.target.value || undefined)
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Min. mesečna renta"
            icon={Euro}
            type="number"
            placeholder="0"
            min={0}
            value={filters.minRent || ""}
            onChange={(e) =>
              onFilterChange(
                "minRent",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />

          <Input
            label="Maks. mesečna renta"
            icon={Euro}
            type="number"
            placeholder="0"
            min={0}
            value={filters.maxRent || ""}
            onChange={(e) =>
              onFilterChange(
                "maxRent",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />

          <Input
            label="Min. mesečni porez"
            icon={Euro}
            type="number"
            placeholder="0"
            min={0}
            value={filters.minTax || ""}
            onChange={(e) =>
              onFilterChange(
                "minTax",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />

          <Input
            label="Maks. mesečni porez"
            icon={Euro}
            type="number"
            placeholder="0"
            min={0}
            value={filters.maxTax || ""}
            onChange={(e) =>
              onFilterChange(
                "maxTax",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />

          <Input
            label="Min. godina izgradnje"
            icon={Calendar}
            type="number"
            min={1800}
            max={new Date().getFullYear()}
            placeholder="1800"
            value={filters.minYearBuilt || ""}
            onChange={(e) =>
              onFilterChange(
                "minYearBuilt",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />

          <Input
            label="Maks. godina izgradnje"
            icon={Calendar}
            type="number"
            min={1800}
            max={new Date().getFullYear()}
            placeholder={String(new Date().getFullYear())}
            value={filters.maxYearBuilt || ""}
            onChange={(e) =>
              onFilterChange(
                "maxYearBuilt",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
        </>
      )}

      {assetCategory === "vehicle" && (
        <>
          <Input
            label="Marka vozila"
            icon={Car}
            type="text"
            placeholder="Npr. Audi, BMW..."
            value={filters.make || ""}
            onChange={(e) =>
              onFilterChange("make", e.target.value || undefined)
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Model vozila"
            icon={Car}
            type="text"
            placeholder="Npr. A4, X5..."
            value={filters.model || ""}
            onChange={(e) =>
              onFilterChange("model", e.target.value || undefined)
            }
            className="py-2! text-xs!"
          />
          <div className="space-y-1.5 text-left w-full relative">
            <label className="text-xs font-bold text-muted-foreground block">
              Tip goriva
            </label>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full text-xs bg-card border border-input rounded-xl pl-3.5 pr-10 py-2 text-foreground focus:outline-none focus:ring-2 focus:border-info-solid focus:ring-info-border transition-all font-medium cursor-pointer flex items-center justify-between text-left"
              >
                <span
                  className={`truncate ${!filters.fuelTypes || filters.fuelTypes.length === 0 ? "text-muted-foreground" : "text-foreground"}`}
                >
                  {!filters.fuelTypes || filters.fuelTypes.length === 0
                    ? "Svi tipovi goriva"
                    : `Izabrano (${filters.fuelTypes.length})`}
                </span>
                <ChevronDown
                  className={`absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint pointer-events-none transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute z-50 w-full mt-1.5 bg-card border border-border rounded-xl shadow-lg py-1.5 max-h-60 overflow-y-auto">
                  {[
                    { value: FuelType.PETROL, label: "Benzin" },
                    { value: FuelType.DIESEL, label: "Dizel" },
                    { value: FuelType.ELECTRIC, label: "Električni" },
                    { value: FuelType.HYBRID, label: "Hibrid" },
                  ].map((fuel) => {
                    const isChecked =
                      filters.fuelTypes?.includes(fuel.value) || false;

                    return (
                      <label
                        key={fuel.value}
                        className="flex items-center gap-3 px-3.5 py-2 hover:bg-muted cursor-pointer text-xs font-medium text-body hover:text-foreground transition-colors select-none"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const current = filters.fuelTypes || [];
                            let updated: FuelType[];

                            if (isChecked) {
                              updated = current.filter(
                                (item) => item !== fuel.value,
                              );
                            } else {
                              updated = [...current, fuel.value];
                            }

                            onFilterChange(
                              "fuelTypes",
                              updated.length > 0 ? updated : undefined,
                            );
                          }}
                          className="h-4 w-4 border-input bg-card text-info focus:ring-info-solid focus:ring-offset-0 cursor-pointer"
                        />
                        <span>{fuel.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          <Input
            label="Min. godina proizvodnje"
            icon={Calendar}
            type="number"
            placeholder="2010"
            min={0}
            value={filters.minYear || ""}
            onChange={(e) =>
              onFilterChange(
                "minYear",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Maks. godina proizvodnje"
            icon={Calendar}
            type="number"
            placeholder="2025"
            min={0}
            value={filters.maxYear || ""}
            onChange={(e) =>
              onFilterChange(
                "maxYear",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
        </>
      )}

      {/* Opšti filteri (kada je izabrano "Sve" ili zajedničko) */}
      <Select
        label="Sortiraj po"
        options={[
          { value: "base_price", label: "Osnovna cena" },
          { value: "name", label: "Naziv" },
          ...(filters.type === "vehicle"
            ? [
                { value: "make", label: "Marka" },
                { value: "model", label: "Model" },
                { value: "production_year", label: "Godina Proizvodnje" },
              ]
            : []),
          ...(filters.type === "property"
            ? [
                { value: "sq_meters", label: "Kvadratura" },
                { value: "location_zone", label: "Lokacija" },
              ]
            : []),
        ]}
        value={filters.sortBy || "base_price"}
        onChange={(e) => onFilterChange("sortBy", e.target.value)}
        className="py-2! text-xs!"
      />

      <Select
        label="Smer sortiranja"
        options={[
          { value: "DESC", label: "Silazno (Najveće/Najnovije)" },
          { value: "ASC", label: "Uzlazno (Najmanje/Najstarije)" },
        ]}
        value={filters.sortOrder || "DESC"}
        onChange={(e) =>
          onFilterChange("sortOrder", e.target.value as "ASC" | "DESC")
        }
        className="py-2! text-xs!"
      />
    </div>
  );
};
