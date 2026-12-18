import React from "react";
import { Insurance } from "../../assets-catalog/types/assets";
import { Trash2, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface AssetInsuranceRowProps {
  item: Insurance;
  index: number;
  insurances: Insurance[];
  availableInsuranceTypes: { value: string; label: string }[];
  currencySymbol: string;
  onTypeChange: (index: number, newType: string) => void;
  onPremiumChange: (index: number, newPremium: string) => void;
  onRemove: (index: number) => void;
}

export const AssetInsuranceRow: React.FC<AssetInsuranceRowProps> = ({
  item,
  index,
  insurances,
  availableInsuranceTypes,
  currencySymbol,
  onTypeChange,
  onPremiumChange,
  onRemove,
}) => {
  const insuranceOptions = availableInsuranceTypes.map((t) => {
    const isAlreadySelected = insurances.some(
      (ins: Insurance, insIndex: number) =>
        insIndex !== index && ins.insurance_type === t.value,
    );
    return {
      value: t.value,
      label: t.label,
      disabled: isAlreadySelected,
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 items-end md:items-center gap-4 bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 transition-all">
      <div className="md:col-span-7 w-full min-w-0">
        <Select
          label={`Tip osiguranja #${index + 1}`}
          options={[
            {
              value: "",
              label: "Izaberite tip osiguranja...",
              disabled: true,
            },
            ...insuranceOptions,
          ]}
          value={item.insurance_type}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onTypeChange(index, e.target.value)
          }
        />
      </div>

      <div className="md:col-span-4 w-full min-w-0">
        <Input
          label={`Godišnja premija (${currencySymbol})`}
          icon={Euro}
          type="number"
          step="0.01"
          value={item.annual_premium}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onPremiumChange(index, e.target.value)
          }
          placeholder="0.00"
        />
      </div>

      <div className="md:col-span-1 flex justify-end md:justify-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onRemove(index)}
          className="p-3 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border-slate-800 hover:border-rose-500/30 h-10.5 w-10.5 shrink-0"
          title="Ukloni polisu"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
