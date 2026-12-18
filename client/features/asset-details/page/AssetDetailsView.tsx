"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { ErrorScreen } from "@/components/ui/ErrorScreen";
import { useAuth } from "@/context/AuthContext";
import { useAssets } from "@/features/assets-catalog/hooks/useAssets";
import { AssetTopBar } from "../components/AssetTopBar";
import { AssetHeader } from "../components/AssetHeader";
import { AssetSpecificDetails } from "../components/AssetSpecificDetails";
import { AssetFeaturesList } from "../components/AssetFeaturesList";
import { AssetMaintenancesList } from "../components/AssetMaintenancesList";
import { AssetMarketCategoryCard } from "../components/AssetMarketCategoryCard";
import { AssetInsurancesList } from "../components/AssetInsurancesList";
import { AssetValuationCard } from "../components/AssetValuationCard";
import { AssetTcoCard } from "../components/AssetTcoCard";

export default function AssetDetailsView() {
  const params = useParams();
  const router = useRouter();
  const assetId = params.assetId as string;

  const { user } = useAuth();

  const {
    fetchAssetById,
    selectedAsset,
    detailLoading,
    detailError,
    valuationData,
    valuationLoading,
    valuationError,
    fetchAssetValuation,
    tcoData,
    tcoLoading,
    tcoError,
    fetchAssetTco,
  } = useAssets();

  useEffect(() => {
    if (assetId) {
      fetchAssetById(assetId);
    }
  }, [assetId]);

  if (detailLoading) {
    return <LoadingScreen message="Učitavanje detalja imovine..." />;
  }

  if (detailError) {
    return (
      <ErrorScreen
        error={detailError}
        onAction={() => router.back()}
        actionLabel="Nazad na listu"
      />
    );
  }

  if (!selectedAsset) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 lg:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <AssetTopBar
          onBack={() => router.push("/assets")}
          isProperty={selectedAsset.asset_type === "property"}
        />
        <AssetHeader selectedAsset={selectedAsset} role={user?.role} />

        {/* Glavni grid sa detaljima i listama */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <AssetSpecificDetails selectedAsset={selectedAsset} />
            <AssetFeaturesList selectedAsset={selectedAsset} />
            <AssetMaintenancesList selectedAsset={selectedAsset} />
          </div>

          <div className="space-y-6">
            <AssetMarketCategoryCard selectedAsset={selectedAsset} />
            <AssetInsurancesList selectedAsset={selectedAsset} />
          </div>
        </div>

        {/* Finansijske analize i kalkulatori u punoj širini na dnu */}
        <div className="space-y-6 pt-4 border-t border-slate-200">
          <h3 className="text-xl font-bold text-slate-900">
            Finansijska analiza i procene
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AssetValuationCard
              assetId={assetId}
              fetchValuation={fetchAssetValuation}
              loading={valuationLoading}
              error={valuationError}
              data={valuationData}
            />

            <AssetTcoCard
              assetId={assetId}
              fetchTco={fetchAssetTco}
              loading={tcoLoading}
              error={tcoError}
              data={tcoData}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
