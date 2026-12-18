import React from "react";
import {
  Home,
  Car,
  MapPin,
  Maximize2,
  Calendar,
  Fuel,
  Layers,
  ArrowRight,
} from "lucide-react";
import { Asset, AssetType } from "../types/assets";

const getFeatureWord = (count: number) => {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return "dodatak";
  } else if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
    return "dodatka";
  } else {
    return "dodataka";
  }
};

interface AssetCardProps {
  asset: Asset;
  onSelect?: (id: string) => void;
}

export function AssetCard({ asset, onSelect }: AssetCardProps) {
  const isProperty = asset.asset_type === AssetType.PROPERTY;
  const property = asset.property;
  const vehicle = asset.vehicle;

  const formattedPrice = new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: asset.currency || "EUR",
    maximumFractionDigits: 0,
  }).format(Number(asset.base_price));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-cyan-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between group shadow-2xs text-slate-900">
      <div>
        {/* Zaglavlje kartice: Tip i badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
              isProperty
                ? "bg-cyan-50 text-cyan-700 border-cyan-200"
                : "bg-purple-50 text-purple-700 border-purple-200"
            }`}
          >
            {isProperty ? (
              <Home className="w-3.5 h-3.5" />
            ) : (
              <Car className="w-3.5 h-3.5" />
            )}
            {isProperty ? "Nekretnina" : "Vozilo"}
          </span>

          {asset.assetFeatures && asset.assetFeatures.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
              <Layers className="w-3 h-3 text-slate-500" />
              {asset.assetFeatures.length}{" "}
              {getFeatureWord(asset.assetFeatures.length)}
            </span>
          )}
        </div>

        {/* Naziv asset-a */}
        <h4 className="text-sm font-bold text-slate-900 mb-4 group-hover:text-cyan-700 transition-colors line-clamp-1">
          {asset.name}
        </h4>

        {/* Specifikacije u zavisnosti od tipa */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/80">
          {isProperty && property ? (
            <>
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <Maximize2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{property.sq_meters} m²</span>
              </div>
              <div className="flex items-center gap-1.5 truncate font-medium text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{property.location_zone}</span>
              </div>
              {property.year_built && (
                <div className="flex items-center gap-1.5 col-span-2 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Izgradjeno: {property.year_built}</span>
                </div>
              )}
            </>
          ) : vehicle ? (
            <>
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{vehicle.production_year}</span>
              </div>
              <div className="flex items-center gap-1.5 capitalize font-medium text-slate-700">
                <Fuel className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{vehicle.fuel_type}</span>
              </div>
            </>
          ) : (
            <div className="col-span-2 italic text-slate-500">
              Nema dodatnih specifikacija
            </div>
          )}
        </div>
      </div>

      {/* Donji deo: Cena i akcija */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200 mt-auto">
        <div>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 block">
            Osnovna cena (Bez Dodataka)
          </span>
          <span className="text-base font-bold text-slate-900 font-mono">
            {formattedPrice}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect?.(asset.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-cyan-50 text-slate-700 hover:text-cyan-700 border border-slate-200 hover:border-cyan-200 transition-colors cursor-pointer shrink-0"
        >
          Detalji
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-700 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>
    </div>
  );
}
