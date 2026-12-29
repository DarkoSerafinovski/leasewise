import React from "react";
import { Button } from "@/components/ui/Button";
import { AssetInsuranceRow } from "@/features/asset-form/components/AssetInsuranceRow";
import { AssetDetails, Insurance } from "../../assets-catalog/types/assets";

export enum InsuranceType {
  KASKO = "Kasko",
  OBAVEZNO = "Obavezno",
  OBJEKAT = "Osiguranje_Objekta",
}

interface AssetInsuranceSectionProps {
  selectedAsset: AssetDetails;
  onChange: (field: string, value: Insurance[]) => void;
}

export const AssetInsuranceSection: React.FC<AssetInsuranceSectionProps> = ({
  selectedAsset,
  onChange,
}) => {
  const insurances: Insurance[] = selectedAsset.insurances || [];
  const assetType = selectedAsset.asset_type || "";
  const currencySymbol = selectedAsset.currency || "EUR";

  const availableInsuranceTypes =
    assetType === "vehicle"
      ? [
          { value: InsuranceType.KASKO, label: "Kasko osiguranje" },
          { value: InsuranceType.OBAVEZNO, label: "Obavezno osiguranje" },
        ]
      : [{ value: InsuranceType.OBJEKAT, label: "Osiguranje objekta" }];

  const handleAddInsurance = () => {
    const selectedTypes = insurances.map((i: Insurance) => i.insurance_type);
    const firstAvailable = availableInsuranceTypes.find(
      (t) => !selectedTypes.includes(t.value),
    );

    if (!firstAvailable && availableInsuranceTypes.length > 0) return;

    const newInsurance: Insurance = {
      id: `temp-${Date.now()}`,
      asset_id: String(selectedAsset.id || ""),
      insurance_type: firstAvailable
        ? firstAvailable.value
        : availableInsuranceTypes[0]?.value || "",
      annual_premium: "",
    };

    onChange("insurances", [...insurances, newInsurance]);
  };

  const handleRemoveInsurance = (index: number) => {
    const updated = insurances.filter((_: Insurance, i: number) => i !== index);
    onChange("insurances", updated);
  };

  const handleTypeChange = (index: number, newType: string) => {
    const updated = [...insurances];
    updated[index] = {
      ...updated[index],
      insurance_type: newType,
    };
    onChange("insurances", updated);
  };

  const handlePremiumChange = (index: number, newPremium: string) => {
    const updated = [...insurances];
    updated[index] = {
      ...updated[index],
      annual_premium: newPremium,
    };
    onChange("insurances", updated);
  };

  return (
    <div className="space-y-6 border-t-2 border-foreground pt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Polise osiguranja
          </h2>
          <p className="mt-1 text-subtle">
            Upravljajte troškovima i vrstama osiguranja za ovaj asset.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddInsurance}
          disabled={insurances.length >= availableInsuranceTypes.length}
        >
          Dodaj osiguranje
        </Button>
      </div>

      <div className="space-y-4">
        {insurances.length === 0 ? (
          <div className="border-2 border-border p-6">
            Nema unetih polisa osiguranja. Kliknite na dugme iznad da dodate
            novu.
          </div>
        ) : (
          insurances.map((item: Insurance, index: number) => (
            <AssetInsuranceRow
              key={item.id || index}
              tone="dark"
              index={index}
              insuranceType={item.insurance_type}
              annualPremium={item.annual_premium}
              selectedTypes={insurances.map((ins) => ins.insurance_type)}
              options={availableInsuranceTypes}
              currencySymbol={currencySymbol}
              onTypeChange={handleTypeChange}
              onPremiumChange={handlePremiumChange}
              onRemove={handleRemoveInsurance}
            />
          ))
        )}
      </div>
    </div>
  );
};
