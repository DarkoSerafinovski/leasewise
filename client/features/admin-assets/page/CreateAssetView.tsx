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
    asset_type: "vehicle",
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
      body_type: "",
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
    } catch {
      // Poruku upisuje hook, a prikazuje se iznad dugmadi.
    }
  };

  return (
    <div className="text-foreground">
      <form onSubmit={handleSubmit} className="max-w-5xl space-y-10">
        <h1 className="text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">
          Novo vozilo
        </h1>

        <div className="border-t-2 border-foreground pt-5">
          <AssetDetailsStep
            name={formData.name}
            asset_type={formData.asset_type}
            base_price={formData.base_price}
            currency={formData.currency}
            market_category_id={formData.market_category_id}
            onChange={handleInputChange}
          />
        </div>

        {formData.asset_type === "vehicle" && (
          <div className="border-t-2 border-foreground pt-5">
            <VehicleDetailsStep
              vehicle={formData.vehicle}
              onChange={handleInputChange}
            />
          </div>
        )}

        {formData.asset_type === "property" && (
          <div className="border-t-2 border-foreground pt-5">
            <PropertyDetailsStep
              property={formData.property}
              onChange={handleInputChange}
            />
          </div>
        )}

        {formData.asset_type && (
          <>
            <div className="border-t-2 border-foreground pt-5">
              <AssetFeaturesStep
                assetFeatures={formData.assetFeatures}
                asset_type={formData.asset_type}
                currency={formData.currency}
                onChange={handleInputChange}
              />
            </div>

            <div className="border-t-2 border-foreground pt-5">
              <AssetMaintenancesStep
                maintenances={formData.maintenances}
                asset_type={formData.asset_type}
                currency={formData.currency}
                onChange={handleInputChange}
              />
            </div>

            <div className="border-t-2 border-foreground pt-5">
              <AssetInsurancesStep
                insurances={formData.insurances}
                asset_type={formData.asset_type}
                currency={formData.currency}
                onChange={handleInputChange}
              />
            </div>

            {error && (
              <p role="alert" className="font-semibold text-danger">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" isLoading={loading}>
                Sačuvajte vozilo
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/assets")}
              >
                Odustanite
              </Button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
