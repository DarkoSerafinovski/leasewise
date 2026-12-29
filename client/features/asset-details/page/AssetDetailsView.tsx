"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ErrorScreen } from "@/components/ui/ErrorScreen";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { UserRole, useAuth } from "@/context/AuthContext";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMoney, formatMonths } from "@/lib/format";
import { OwnershipCost } from "../components/OwnershipCost";
import { PriceList } from "../components/PriceList";
import { VehicleHero } from "../components/VehicleHero";

/** `KASKO_PUNO` iz baze postaje „Kasko puno“. */
const formatInsuranceType = (type: string) => {
  const text = type.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export default function AssetDetailsView() {
  const { assetId } = useParams<{ assetId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { data: asset, error, isPending } = useVehicle(assetId);

  if (isPending) return <LoadingScreen message="Učitavanje vozila..." />;

  // Platforma trenutno radi samo sa vozilima; nekretnine ostaju u bazi.
  if (error || asset.asset_type !== "vehicle") {
    return (
      <ErrorScreen
        title="Vozilo nije pronađeno"
        error={
          error
            ? getApiErrorMessage(error, "Vozilo trenutno nije dostupno.")
            : "Platforma trenutno radi samo sa vozilima."
        }
        onAction={() => router.push("/assets")}
        actionLabel="Nazad na katalog"
      />
    );
  }

  const { currency } = asset;

  return (
    <div className="space-y-6">
      <Link
        href="/assets"
        className="block w-fit font-semibold underline underline-offset-4"
      >
        Nazad na katalog
      </Link>

      <VehicleHero asset={asset} isAdmin={user?.role === UserRole.ADMIN} />
      <OwnershipCost asset={asset} />

      <div className="grid gap-10 pt-4 lg:grid-cols-3">
        <PriceList
          title="Dodatna oprema"
          emptyText="Ovo vozilo nema dodatnu opremu."
          items={(asset.assetFeatures ?? []).map((item) => ({
            key: item.feature_id,
            name: item.feature.name,
            price: `+${formatMoney(item.price_impact, currency)}`,
          }))}
        />
        <PriceList
          title="Servisi"
          emptyText="Servisi nisu uneti."
          items={(asset.maintenances ?? []).map((item) => ({
            key: item.id,
            name: item.maintenanceType.name,
            detail: `Na ${formatMonths(item.frequency_months)}. ${item.maintenanceType.description ?? ""}`,
            price: formatMoney(item.estimated_cost, currency),
          }))}
        />
        <PriceList
          title="Osiguranje"
          emptyText="Osiguranje nije uneto."
          items={(asset.insurances ?? []).map((item) => ({
            key: item.id,
            name: formatInsuranceType(item.insurance_type),
            detail: "Godišnja premija",
            price: formatMoney(item.annual_premium, currency),
          }))}
        />
      </div>
    </div>
  );
}
