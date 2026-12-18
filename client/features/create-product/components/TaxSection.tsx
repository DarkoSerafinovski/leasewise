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
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm text-slate-900">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Poreska pravila i PDV
        </h2>
        <p className="text-xs text-slate-600 mt-1">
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
          label="Priznavanje troškova (%)"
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
              className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 disabled:opacity-50"
            />
            <span className="text-xs font-semibold text-slate-300">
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
              className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 disabled:opacity-50"
            />
            <span className="text-xs font-semibold text-slate-300">
              Vanbilansna evidencija (Off-balance sheet)
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
