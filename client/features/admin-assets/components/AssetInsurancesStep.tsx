import React, { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { AssetInsuranceRow } from "@/features/asset-form/components/AssetInsuranceRow";
import { toNumberOrEmpty } from "@/features/asset-form/components/rowTone";

interface InsuranceItem {
  insurance_type: string;
  annual_premium: number | "";
}

interface AssetInsurancesStepProps {
  insurances: InsuranceItem[];
  asset_type: "vehicle" | "property" | string;
  currency: string;
  onChange: (field: "insurances", value: InsuranceItem[]) => void;
}

export const AssetInsurancesStep: React.FC<AssetInsurancesStepProps> = ({
  insurances,
  asset_type,
  currency,
  onChange,
}) => {
  useEffect(() => {
    if (asset_type === "vehicle" && insurances.length === 0) {
      onChange("insurances", [
        { insurance_type: "Obavezno", annual_premium: "" },
      ]);
    } else if (asset_type === "property" && insurances.length === 0) {
      onChange("insurances", [
        { insurance_type: "Osiguranje_Objekta", annual_premium: "" },
      ]);
    }
  }, [asset_type]);

  if (!asset_type) return null;

  const getAvailableOptions = () => {
    if (asset_type === "vehicle") {
      return [
        { value: "Obavezno", label: "Obavezno osiguranje" },
        { value: "Kasko", label: "Kasko osiguranje" },
      ];
    }
    if (asset_type === "property") {
      return [{ value: "Osiguranje_Objekta", label: "Osiguranje objekta" }];
    }
    return [];
  };

  const availableOptions = getAvailableOptions();

  const handleAddInsurance = () => {
    const selectedTypes = insurances.map((i) => i.insurance_type);
    const firstAvailable = availableOptions.find(
      (opt) => !selectedTypes.includes(opt.value),
    );

    if (!firstAvailable) return;

    const newItem: InsuranceItem = {
      insurance_type: firstAvailable.value,
      annual_premium: "",
    };

    onChange("insurances", [...insurances, newItem]);
  };

  const handleRemoveInsurance = (index: number) => {
    const updated = insurances.filter((_, i) => i !== index);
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

  const handlePremiumChange = (index: number, newPremium: number | "") => {
    const updated = [...insurances];
    updated[index] = {
      ...updated[index],
      annual_premium: newPremium,
    };
    onChange("insurances", updated);
  };

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Osiguranje</h2>
          <p className="mt-1 text-subtle">
            Definišite polise osiguranja i godišnje premije.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddInsurance}
          disabled={insurances.length >= availableOptions.length}
        >
          Dodaj osiguranje
        </Button>
      </div>

      <div className="space-y-4">
        {insurances.length === 0 ? (
          <div className="border-2 border-border p-6">
            <p className="font-semibold">Nema unetog osiguranja.</p>
            <p className="mt-1 text-subtle">
              Kliknite na dugme iznad da dodate osiguranje.
            </p>
          </div>
        ) : (
          insurances.map((item, index) => (
            <AssetInsuranceRow
              key={index}
              index={index}
              insuranceType={item.insurance_type}
              annualPremium={item.annual_premium}
              selectedTypes={insurances.map((ins) => ins.insurance_type)}
              options={availableOptions}
              currencySymbol={currency}
              onTypeChange={handleTypeChange}
              onPremiumChange={(i, raw) =>
                handlePremiumChange(i, toNumberOrEmpty(raw))
              }
              onRemove={handleRemoveInsurance}
              isMandatory={false}
            />
          ))
        )}
      </div>
    </div>
  );
};
