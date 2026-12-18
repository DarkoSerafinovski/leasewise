import React, { useEffect } from "react";
import { Plus, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AssetInsuranceRow } from "./AssetInsuranceRow";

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
    <div className="space-y-6 text-slate-900">
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="pb-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            5. Osiguranje
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Definišite polise osiguranja i godišnje premije.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleAddInsurance}
          disabled={insurances.length >= availableOptions.length}
          className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border-emerald-200 hover:border-emerald-600 text-xs font-bold uppercase tracking-wider h-9 px-3 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Dodaj osiguranje
        </Button>
      </div>

      <div className="space-y-4">
        {insurances.length === 0 ? (
          <div className="text-center p-6 border border-dashed border-slate-300 bg-slate-50 rounded-2xl">
            <ShieldAlert className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Nema unetog osiguranja.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Kliknite na dugme iznad da dodate osiguranje.
            </p>
          </div>
        ) : (
          insurances.map((item, index) => (
            <AssetInsuranceRow
              key={index}
              item={item}
              index={index}
              insurances={insurances}
              availableOptions={availableOptions}
              currencySymbol={currency}
              onTypeChange={handleTypeChange}
              onPremiumChange={handlePremiumChange}
              onRemove={handleRemoveInsurance}
              isMandatory={false}
            />
          ))
        )}
      </div>
    </div>
  );
};
