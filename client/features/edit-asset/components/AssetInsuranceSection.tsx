import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AssetInsuranceRow } from "./AssetInsuranceRow";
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
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 lg:p-8 backdrop-blur-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Polise osiguranja
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Upravljajte troškovima i vrstama osiguranja za ovaj asset.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddInsurance}
          disabled={insurances.length >= availableInsuranceTypes.length}
          className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border-emerald-500/30 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Dodaj osiguranje
        </Button>
      </div>

      <div className="space-y-4">
        {insurances.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
            Nema unetih polisa osiguranja. Kliknite na dugme iznad da dodate
            novu.
          </div>
        ) : (
          insurances.map((item: Insurance, index: number) => (
            <AssetInsuranceRow
              key={item.id || index}
              item={item}
              index={index}
              insurances={insurances}
              availableInsuranceTypes={availableInsuranceTypes}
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
