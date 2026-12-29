"use client";

import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { AssetBasicInfoSection } from "./AssetBasicInfoSection";
import { VehicleDetailsSection } from "./VehicleDetailsSection";
import { PropertyDetailsSection } from "./PropertyDetailsSection";
import { AssetFeaturesSection } from "./AssetFeaturesSection";
import { AssetMaintenanceSection } from "./AssetMaintenanceSection";
import {
  AssetDetails,
  AssetFeature,
  Feature,
  Insurance,
  Maintenance,
  MarketCategory,
} from "@/features/assets-catalog/types/assets";
import { MaintenanceType } from "../types/features";
import { AssetMarketCategorySection } from "./AssetMarketCategorySection";
import { AssetInsuranceSection } from "./AssetInsuranceSection";
import { useEditData } from "../hooks/useEditData"; // Proveri putanju do tvog hook-a
import { Button } from "@/components/ui/Button";

interface EditAssetFormProps {
  selectedAsset: AssetDetails;
  allAssetFeatures: Feature[];
  allMaintenances: MaintenanceType[];
  marketCategories: MarketCategory[];
}

export const EditAssetForm: React.FC<EditAssetFormProps> = ({
  selectedAsset,
  allAssetFeatures,
  allMaintenances,
  marketCategories,
}) => {
  const [formData, setFormData] = useState<AssetDetails>({ ...selectedAsset });
  const { updateAsset, loading, error } = useEditData();
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = (
    field: string,
    value: string | number | AssetFeature[] | Maintenance[] | Insurance[],
  ) => {
    setFormData((prev: AssetDetails) => {
      let updated: AssetDetails;

      if (field.includes(".")) {
        const [parent, child] = field.split(".");

        if (parent === "vehicle" || parent === "property") {
          updated = {
            ...prev,
            [parent]: {
              ...(prev[parent] || {}),
              [child]: value,
            },
          };
          return updated;
        }
      }

      updated = {
        ...prev,
        [field]: value,
      };

      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);

    try {
      await updateAsset(selectedAsset.id, formData);
      await queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      setSuccessMessage("Uspešno sačuvane izmene!");
    } catch {}
  };

  const assetType = formData.asset_type;
  const isProperty = assetType === "property";

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl space-y-10">
      <div>
        <h1 className="text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">
          Izmena vozila
        </h1>
        <p className="mt-3 text-lg text-subtle">{formData.name}</p>
      </div>

      <AssetBasicInfoSection selectedAsset={formData} onChange={handleChange} />

      {isProperty ? (
        <PropertyDetailsSection
          selectedAsset={formData}
          onChange={handleChange}
        />
      ) : (
        <VehicleDetailsSection
          selectedAsset={formData}
          onChange={handleChange}
        />
      )}

      <AssetFeaturesSection
        selectedAsset={formData}
        onChange={handleChange}
        allAssetFeatures={allAssetFeatures}
      />

      <AssetMaintenanceSection
        selectedAsset={formData}
        onChange={handleChange}
        allMaintenances={allMaintenances}
      />

      <AssetMarketCategorySection
        selectedAsset={formData}
        onChange={handleChange}
        availableMarketCategories={marketCategories}
      />

      <AssetInsuranceSection selectedAsset={formData} onChange={handleChange} />

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}

      {successMessage && (
        <p role="status" className="font-semibold text-success">
          {successMessage}
        </p>
      )}

      <Button type="submit" isLoading={loading}>
        Sačuvajte izmene
      </Button>
    </form>
  );
};
