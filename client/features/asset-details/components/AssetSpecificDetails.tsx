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
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-slate-900">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building2 size={18} className="text-cyan-600" />
            Specifični podaci nekretnine
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Maximize2 size={14} className="text-slate-400" /> Kvadratura
              </span>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {selectedAsset.property.sq_meters} m²
              </p>
            </div>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <MapPin size={14} className="text-slate-400" /> Lokacijska zona
              </span>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {selectedAsset.property.location_zone}
              </p>
            </div>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500">
                Godina izgradnje
              </span>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {selectedAsset.property.year_built}
              </p>
            </div>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500">
                Proc. mesečna kirija
              </span>
              <p className="text-lg font-bold mt-1 text-emerald-700">
                {Number(
                  selectedAsset.property.estimated_monthly_rent,
                ).toLocaleString()}{" "}
                {selectedAsset.currency}
              </p>
            </div>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500">
                Godišnji porez
              </span>
              <p className="text-lg font-bold mt-1 text-amber-700">
                {Number(
                  selectedAsset.property.annual_property_tax,
                ).toLocaleString()}{" "}
                {selectedAsset.currency}
              </p>
            </div>
          </div>
        </div>
      )}

      {!isProperty && selectedAsset.vehicle && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-slate-900">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Car size={18} className="text-purple-600" />
            Specifični podaci vozila
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500">
                Marka i model
              </span>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {selectedAsset.vehicle.make} {selectedAsset.vehicle.model}
              </p>
            </div>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Calendar size={14} className="text-slate-400" /> Godina
                proizvodnje
              </span>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {selectedAsset.vehicle.production_year}
              </p>
            </div>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 sm:col-span-2">
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Fuel size={14} className="text-slate-400" /> Tip goriva
              </span>
              <p className="text-lg font-bold text-slate-900 mt-1 capitalize">
                {selectedAsset.vehicle.fuel_type}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
