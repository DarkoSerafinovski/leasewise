"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AdminPage } from "@/features/admin/components/admin-ui";
import { VehiclePreview } from "../components/VehiclePreview";
import { AssetFormData } from "../types/asset.types";
import { useCreateAsset } from "../hooks/useCreateAsset";
import { AssetDetailsStep } from "../components/AssetDetailsStep";
import { VehicleDetailsStep } from "../components/VehicleDetailsStep";
import { PropertyDetailsStep } from "../components/PropertyDetailsStep";
import { AssetFeaturesStep } from "../components/AssetFeatureDetailsStep";
import { AssetMaintenancesStep } from "../components/AssetMaintenancesStep";
import { AssetInsurancesStep } from "../components/AssetInsurancesStep";

const SECTION = "bg-muted px-5 py-6 sm:px-9 sm:py-8";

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
    <AdminPage title="Novo vozilo">
      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="min-w-0 space-y-5">
          <div className={SECTION}>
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
            <div className={SECTION}>
              <VehicleDetailsStep
                vehicle={formData.vehicle}
                onChange={handleInputChange}
              />
            </div>
          )}

          {formData.asset_type === "property" && (
            <div className={SECTION}>
              <PropertyDetailsStep
                property={formData.property}
                onChange={handleInputChange}
              />
            </div>
          )}

          {formData.asset_type && (
            <>
              <div className={SECTION}>
                <AssetFeaturesStep
                  assetFeatures={formData.assetFeatures}
                  asset_type={formData.asset_type}
                  currency={formData.currency}
                  onChange={handleInputChange}
                />
              </div>

              <div className={SECTION}>
                <AssetMaintenancesStep
                  maintenances={formData.maintenances}
                  asset_type={formData.asset_type}
                  currency={formData.currency}
                  onChange={handleInputChange}
                />
              </div>

              <div className={SECTION}>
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
        </div>
        <VehiclePreview form={formData} />
      </form>
    </AdminPage>
  );
}
