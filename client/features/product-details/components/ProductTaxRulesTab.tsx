"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { TaxRules } from "../types/product-details-types";

interface ProductTaxRulesTabProps {
  taxRules: TaxRules;
  isEditing: boolean;
  onChange: (
    section: "tax_rules",
    field: keyof TaxRules,
    value: string | number | boolean,
  ) => void;
}

export function ProductTaxRulesTab({
  taxRules,
  isEditing,
  onChange,
}: ProductTaxRulesTabProps) {
  return (
    <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm text-slate-900">
      <h3 className="text-lg font-bold text-slate-900 mb-5">Poreska pravila</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
        <Input
          label="PDV odbitak (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={taxRules.vat_deductible_pct}
          onChange={(e) =>
            onChange("tax_rules", "vat_deductible_pct", e.target.value)
          }
        />

        <Input
          label="Priznavanje troškova (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={taxRules.expense_recognition_pct}
          onChange={(e) =>
            onChange("tax_rules", "expense_recognition_pct", e.target.value)
          }
        />

        {/* Ubrzana amortizacija (Checkbox) */}
        <div className="flex flex-col justify-end">
          <label
            className={`flex items-center gap-3 w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-3 h-11.5 select-none shadow-2xs ${
              isEditing
                ? "cursor-pointer hover:border-slate-300"
                : "cursor-default opacity-75"
            }`}
          >
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={taxRules.depreciation_acceleration_allowed}
              onChange={(e) =>
                onChange(
                  "tax_rules",
                  "depreciation_acceleration_allowed",
                  e.target.checked,
                )
              }
              className="w-4 h-4 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer disabled:opacity-50"
            />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Dozvoljena ubrzana amortizacija
            </span>
          </label>
        </div>

        {/* Off-balance sheet (Checkbox) */}
        <div className="flex flex-col justify-end">
          <label
            className={`flex items-center gap-3 w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-3 h-11.5 select-none shadow-2xs ${
              isEditing
                ? "cursor-pointer hover:border-slate-300"
                : "cursor-default opacity-75"
            }`}
          >
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={taxRules.is_off_balance_sheet}
              onChange={(e) =>
                onChange("tax_rules", "is_off_balance_sheet", e.target.checked)
              }
              className="w-4 h-4 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer disabled:opacity-50"
            />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Vanbilansna evidencija (Off-balance)
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
