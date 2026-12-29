"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ErrorScreen } from "@/components/ui/ErrorScreen";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useEditData } from "../hooks/useEditData";
import { useAssets } from "@/features/assets-catalog/hooks/useAssets";
import { EditAssetForm } from "../components/EditAssetForm";

export default function EditAssetView() {
  const params = useParams();
  const router = useRouter();
  const id = params.assetId as string;

  const {
    features,
    maintenanceTypes,
    marketCategories,
    fetchFeatures,
    fetchMaintenanceTypes,
    fetchMarketCategories,
  } = useEditData();

  const { selectedAsset, detailError, fetchAssetById } = useAssets();

  useEffect(() => {
    if (id) {
      fetchAssetById(id);
    }
  }, [id]);

  const assetType = selectedAsset?.asset_type;

  useEffect(() => {
    if (!assetType) return;
    const type =
      assetType === "property" ? "property_feature" : "vehicle_equipment";
    fetchFeatures(type);
  }, [assetType]);

  useEffect(() => {
    if (!assetType) return;
    fetchMaintenanceTypes(assetType);
  }, [assetType]);

  useEffect(() => {
    if (!assetType) return;
    fetchMarketCategories(assetType);
  }, [assetType]);

  if (detailError) {
    return (
      <ErrorScreen
        title="Vozilo nije pronađeno"
        error={detailError}
        onAction={() => router.push("/assets")}
        actionLabel="Nazad na katalog"
      />
    );
  }

  if (!selectedAsset) {
    return <LoadingScreen />;
  }

  return (
    <div className="space-y-8 text-foreground">
      <Button variant="secondary" size="sm" onClick={() => router.back()}>
        <ArrowLeft size={16} />
        <span>Nazad</span>
      </Button>

      <EditAssetForm
        key={selectedAsset.id}
        selectedAsset={selectedAsset}
        allAssetFeatures={features}
        allMaintenances={maintenanceTypes}
        marketCategories={marketCategories}
      />
    </div>
  );
}
