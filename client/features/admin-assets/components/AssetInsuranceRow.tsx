import React from "react";
import { Trash2, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface InsuranceItem {
  insurance_type: string;
  annual_premium: number | "";
}

interface AssetInsuranceRowProps {
  item: InsuranceItem;
  index: number;
  insurances: InsuranceItem[];
  availableOptions: { value: string; label: string }[];
  currencySymbol: string;
  onTypeChange: (index: number, newType: string) => void;
  onPremiumChange: (index: number, newPremium: number | "") => void;
  onRemove: (index: number) => void;
  isMandatory?: boolean; // Da li je obavezno (onemogućava brisanje/menjanje tipa ako jeste)
}

export const AssetInsuranceRow: React.FC<AssetInsuranceRowProps> = ({
  item,
  index,
  insurances,
  availableOptions,
  currencySymbol,
  onTypeChange,
  onPremiumChange,
  onRemove,
  isMandatory = false,
}) => {
  const typeOptions = availableOptions.map((opt) => {
    const isAlreadySelected = insurances.some(
      (ins, insIndex) => insIndex !== index && ins.insurance_type === opt.value,
    );
    return {
      value: opt.value,
      label: opt.label,
      disabled: isAlreadySelected,
    };
  });

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-end gap-4 p-4 bg-slate-50/70 border border-slate-200 rounded-2xl relative shadow-2xs text-slate-900">
      <div className="flex-1">
        <Select
          label={`Tip osiguranja #${index + 1}`}
          options={typeOptions}
          value={item.insurance_type}
          disabled={isMandatory}
          onChange={(e) => onTypeChange(index, e.target.value)}
        />
      </div>

      <div className="flex-1">
        <Input
          label={`Godišnja premija (${currencySymbol || "EUR"})`}
          icon={Euro}
          type="number"
          step="0.01"
          placeholder="0.00"
          value={item.annual_premium}
          onChange={(e) =>
            onPremiumChange(
              index,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
        />
      </div>

      <div className="flex justify-end lg:pb-0.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => onRemove(index)}
          disabled={isMandatory}
          className={`p-0 border-slate-200 h-11 w-11 shrink-0 rounded-xl inline-flex items-center justify-center transition-colors ${
            isMandatory
              ? "opacity-40 cursor-not-allowed bg-slate-100 text-slate-400"
              : "cursor-pointer bg-white text-slate-500 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-200"
          }`}
          title={
            isMandatory
              ? "Obavezno osiguranje se ne može ukloniti"
              : "Ukloni osiguranje"
          }
        >
          <Trash2 className="h-4 w-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
};
