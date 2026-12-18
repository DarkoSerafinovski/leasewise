"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AssetFormData } from "../types/asset.types";
import { useCreateAsset } from "../hooks/useCreateAsset";
import { AssetDetailsStep } from "../components/AssetDetailsStep";
import { VehicleDetailsStep } from "../components/VehicleDetailsStep";
import { PropertyDetailsStep } from "../components/PropertyDetailsStep";
import { AssetFeaturesStep } from "../components/AssetFeatureDetailsStep";
import { AssetMaintenancesStep } from "../components/AssetMaintenancesStep";
import { AssetInsurancesStep } from "../components/AssetInsurancesStep";

export default function CreateAssetView() {
  const router = useRouter();
  const [formData, setFormData] = React.useState<AssetFormData>({
    name: "",
    base_price: "",
    currency: "EUR",
    asset_type: "",
    market_category_id: "",
    property: {
      sq_meters: "",
      location_zone: "",
      estimated_monthly_rent: "",
      annual_property_tax: "",
    },
    vehicle: {
      make: "",
      model: "",
      production_year: "",
      fuel_type: "",
    },
    assetFeatures: [],
    maintenances: [],
    insurances: [],
  });

  const handleInputChange = <K extends keyof AssetFormData>(
    field: K,
    value: AssetFormData[K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const { createAsset, loading, error } = useCreateAsset();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAsset(formData);
      router.push("/assets");
    } catch (err) {
      console.error("Greška pri slanju forme:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 text-slate-900">
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl mx-auto p-6 sm:p-8 bg-white text-slate-900 shadow-sm rounded-2xl border border-slate-200 space-y-8"
      >
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Kreiranje nove imovine
        </h1>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-medium shadow-2xs">
            {error}
          </div>
        )}

        <AssetDetailsStep
          name={formData.name}
          asset_type={formData.asset_type}
          base_price={formData.base_price}
          currency={formData.currency}
          market_category_id={formData.market_category_id}
          onChange={handleInputChange}
        />

        {formData.asset_type === "vehicle" && (
          <div className="pt-6 border-t border-slate-200 animate-fade-in">
            <VehicleDetailsStep
              vehicle={formData.vehicle}
              onChange={handleInputChange}
            />
          </div>
        )}

        {formData.asset_type === "property" && (
          <div className="pt-6 border-t border-slate-200 animate-fade-in">
            <PropertyDetailsStep
              property={formData.property}
              onChange={handleInputChange}
            />
          </div>
        )}

        {formData.asset_type && (
          <>
            <div className="pt-6 border-t border-slate-200 animate-fade-in">
              <AssetFeaturesStep
                assetFeatures={formData.assetFeatures}
                asset_type={formData.asset_type}
                currency={formData.currency}
                onChange={handleInputChange}
              />
            </div>

            <div className="pt-6 border-t border-slate-200 animate-fade-in">
              <AssetMaintenancesStep
                maintenances={formData.maintenances}
                asset_type={formData.asset_type}
                currency={formData.currency}
                onChange={handleInputChange}
              />
            </div>

            <div className="pt-6 border-t border-slate-200 animate-fade-in">
              <AssetInsurancesStep
                insurances={formData.insurances}
                asset_type={formData.asset_type}
                currency={formData.currency}
                onChange={handleInputChange}
              />
            </div>

            <div className="pt-8 border-t border-slate-200 flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/assets")}
                className="px-6 py-2.5 bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                Otkaži
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {loading ? "Kreiranje u toku..." : "Sačuvaj imovinu"}
              </Button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
