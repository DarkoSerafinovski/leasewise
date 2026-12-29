import React from "react";
import { Trash2, Euro } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  optionsExcludingOthers,
  ROW_CONTAINER,
  ROW_REMOVE_BUTTON,
  type RowTone,
} from "./rowTone";

interface AssetInsuranceRowProps {
  index: number;
  insuranceType: string;
  annualPremium: number | string;
  selectedTypes: ReadonlyArray<string>;
  options: { value: string; label: string }[];
  currencySymbol: string;
  onTypeChange: (index: number, newType: string) => void;
  onPremiumChange: (index: number, raw: string) => void;
  onRemove: (index: number) => void;
  /** Obavezno osiguranje: tip se ne menja i red se ne briše. */
  isMandatory?: boolean;
  tone?: RowTone;
}

/** Red "tip osiguranja + godišnja premija" (kreiranje i izmena imovine). */
export const AssetInsuranceRow: React.FC<AssetInsuranceRowProps> = ({
  index,
  insuranceType,
  annualPremium,
  selectedTypes,
  options,
  currencySymbol,
  onTypeChange,
  onPremiumChange,
  onRemove,
  isMandatory = false,
  tone = "light",
}) => {
  const typeOptions = optionsExcludingOthers(options, selectedTypes, index);

  return (
    <div className={ROW_CONTAINER[tone]}>
      <div className="flex-1 min-w-0">
        <Select
          label={`Tip osiguranja #${index + 1}`}
          options={[
            { value: "", label: "Izaberite tip osiguranja...", disabled: true },
            ...typeOptions,
          ]}
          value={insuranceType}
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
          value={annualPremium}
          onChange={(e) => onPremiumChange(index, e.target.value)}
        />
      </div>

      <div className="flex justify-end lg:pb-0.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => onRemove(index)}
          disabled={isMandatory}
          className={`${ROW_REMOVE_BUTTON[tone]} ${isMandatory ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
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
