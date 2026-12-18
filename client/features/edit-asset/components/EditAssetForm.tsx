"use client";

import React, { useState } from "react";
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
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = (
    field: string,
    value: string | number | AssetFeature[] | Maintenance[] | Insurance[],
  ) => {
    console.log(
      `%c[handleChange] Polje: "${field}"`,
      "color: #38bdf8; font-weight: bold;",
      {
        novaVrednost: value,
      },
    );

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
          console.log(
            `%c[handleChange - Nested Update (${parent}.${child})]:`,
            "color: #a855f7;",
            updated,
          );
          return updated;
        }
      }

      updated = {
        ...prev,
        [field]: value,
      };

      console.log(
        `%c[handleChange - Root Update (${field})]:`,
        "color: #10b981;",
        updated,
      );
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);

    try {
      await updateAsset(selectedAsset.id, formData);
      setSuccessMessage("Uspešno sačuvane izmene!");
    } catch {}
  };

  const assetType = formData.asset_type;
  const isProperty = assetType === "property";

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Izmena asset-a</h1>
        <p className="text-sm text-slate-400 mt-1">
          Ažurirajte informacije za:{" "}
          <span className="text-slate-200 font-medium">{formData.name}</span>
        </p>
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
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-sm">
          {successMessage}
        </div>
      )}

      <div className="flex justify-end gap-4 pt-4 border-t border-slate-800">
        <Button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading && (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {loading ? "Čuvanje..." : "Sačuvaj izmene"}
        </Button>
      </div>
    </form>
  );
};
