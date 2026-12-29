import React from "react";
import {
  Building2,
  Maximize2,
  MapPin,
  Car,
  Calendar,
  Fuel,
} from "lucide-react";
import { AssetDetails } from "../../assets-catalog/types/assets";
import {
  BODY_TYPE_LABELS,
  formatArea,
  formatLocationZone,
  formatMoney,
  formatFuelType,
} from "@/lib/format";

interface AssetSpecificDetailsProps {
  selectedAsset: AssetDetails;
}

export const AssetSpecificDetails: React.FC<AssetSpecificDetailsProps> = ({
  selectedAsset,
}) => {
  const isProperty = selectedAsset.asset_type === "property";

  return (
    <>
      {isProperty && selectedAsset.property && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4 text-foreground">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Building2 size={18} className="text-info" />
            Specifični podaci nekretnine
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Maximize2 size={14} className="text-faint" /> Kvadratura
              </span>
              <p className="text-lg font-bold text-foreground mt-1">
                {formatArea(selectedAsset.property.sq_meters)}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <MapPin size={14} className="text-faint" /> Lokacijska zona
              </span>
              <p className="text-lg font-bold text-foreground mt-1">
                {formatLocationZone(selectedAsset.property.location_zone)}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground">
                Godina izgradnje
              </span>
              <p className="text-lg font-bold text-foreground mt-1">
                {selectedAsset.property.year_built}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground">
                Proc. mesečna kirija
              </span>
              <p className="text-lg font-bold mt-1 text-brand">
                {formatMoney(
                  selectedAsset.property.estimated_monthly_rent,
                  selectedAsset.currency,
                )}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground">
                Godišnji porez
              </span>
              <p className="text-lg font-bold mt-1 text-warning">
                {formatMoney(
                  selectedAsset.property.annual_property_tax,
                  selectedAsset.currency,
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {!isProperty && selectedAsset.vehicle && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4 text-foreground">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Car size={18} className="text-highlight" />
            Specifični podaci vozila
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground">
                Marka i model
              </span>
              <p className="text-lg font-bold text-foreground mt-1">
                {selectedAsset.vehicle.make} {selectedAsset.vehicle.model}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Calendar size={14} className="text-faint" /> Godina proizvodnje
              </span>
              <p className="text-lg font-bold text-foreground mt-1">
                {selectedAsset.vehicle.production_year}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Fuel size={14} className="text-faint" /> Tip goriva
              </span>
              <p className="text-lg font-bold text-foreground mt-1 capitalize">
                {formatFuelType(selectedAsset.vehicle.fuel_type)}
              </p>
            </div>
            <div className="bg-muted/70 p-4 rounded-xl border border-border">
              <span className="text-xs font-medium text-muted-foreground">
                Karoserija
              </span>
              <p className="text-lg font-bold text-foreground mt-1">
                {BODY_TYPE_LABELS[selectedAsset.vehicle.body_type]}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
