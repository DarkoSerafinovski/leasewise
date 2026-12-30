"use client";

import { Input } from "@/components/ui/Input";
import { TaxRules } from "../../product-details/types/product-details-types";

interface TaxSectionProps {
  taxRules: TaxRules;
  onChange: <K extends keyof TaxRules>(field: K, value: TaxRules[K]) => void;
  isEditing?: boolean;
}

export function TaxSection({
  taxRules,
  onChange,
  isEditing = true,
}: TaxSectionProps) {
  return (
    <div className="space-y-5 bg-muted px-5 py-6 sm:px-9 sm:py-8">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Poreska pravila i PDV
        </h2>
        <p className="mt-1 text-subtle">
          Definišite pravila odbitka PDV-a, poreskog bilansa i amortizacije.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="PDV odbitak (%)"
          type="number"
          step="0.01"
          min="0"
          max="100"
          disabled={!isEditing}
          value={taxRules.vat_deductible_pct}
          onChange={(e) =>
            onChange("vat_deductible_pct", Number(e.target.value))
          }
        />

        <Input
          label="Priznat trošak kamate ili zakupa (%)"
          type="number"
          step="0.01"
          min="0"
          max="100"
          disabled={!isEditing}
          value={taxRules.expense_recognition_pct}
          onChange={(e) =>
            onChange("expense_recognition_pct", Number(e.target.value))
          }
        />

        <div className="space-y-1.5 flex flex-col justify-end pt-2">
          <label className="flex items-center gap-2 cursor-pointer py-2">
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={taxRules.depreciation_acceleration_allowed}
              onChange={(e) =>
                onChange("depreciation_acceleration_allowed", e.target.checked)
              }
              className="h-5 w-5 accent-primary disabled:opacity-50"
            />
            <span className="font-semibold">
              Dozvoljena ubrzana amortizacija
            </span>
          </label>
        </div>

        <div className="space-y-1.5 flex flex-col justify-end pt-2">
          <label className="flex items-center gap-2 cursor-pointer py-2">
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={taxRules.is_off_balance_sheet}
              onChange={(e) =>
                onChange("is_off_balance_sheet", e.target.checked)
              }
              className="h-5 w-5 accent-primary disabled:opacity-50"
            />
            <span className="font-semibold">Vodi se van bilansa</span>
          </label>
        </div>
      </div>
    </div>
  );
}
