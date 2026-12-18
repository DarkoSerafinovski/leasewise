"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import {
  ProductConditions,
  IndexRateRef,
} from "../types/product-details-types";
import { Select } from "@/components/ui/Select";

interface ProductConditionsTabProps {
  conditions: ProductConditions;
  isEditing: boolean;
  maxDtiAllowed: number;
  indexRates: IndexRateRef[];
  onChange: (
    section: "conditions" | "root",
    field: string,
    value: string | number | boolean | IndexRateRef,
  ) => void;
}

export function ProductConditionsTab({
  conditions,
  isEditing,
  maxDtiAllowed,
  indexRates,
  onChange,
}: ProductConditionsTabProps) {
  const indexRateOptions = indexRates.map((rate) => ({
    value: rate.id,
    label: `${rate.name} (${rate.current_value}%)`,
  }));

  return (
    <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6 text-slate-900">
      <h3 className="text-lg font-bold text-slate-900">Finansijski uslovi</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Input
          label="Nominalna kamatna stopa (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={conditions.nominal_interest_rate}
          onChange={(e) =>
            onChange("conditions", "nominal_interest_rate", e.target.value)
          }
        />

        <Input
          label="Efektivna kamatna stopa - EKS (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={conditions.effective_interest_rate}
          onChange={(e) =>
            onChange("conditions", "effective_interest_rate", e.target.value)
          }
        />

        <Input
          label="Marža (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={conditions.margin}
          onChange={(e) => onChange("conditions", "margin", e.target.value)}
        />

        <Input
          label="Maks. rok otplate (meseci)"
          type="number"
          disabled={!isEditing}
          value={conditions.max_tenure_months}
          onChange={(e) =>
            onChange("conditions", "max_tenure_months", Number(e.target.value))
          }
        />

        <Input
          label="Min. učešće (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={conditions.min_down_payment_pct}
          onChange={(e) =>
            onChange("conditions", "min_down_payment_pct", e.target.value)
          }
        />

        <Input
          label="Naknada za obradu (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={conditions.processing_fee_pct}
          onChange={(e) =>
            onChange("conditions", "processing_fee_pct", e.target.value)
          }
        />

        <Input
          label="Rezidualna vrednost (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={conditions.residual_value_pct}
          onChange={(e) =>
            onChange("conditions", "residual_value_pct", e.target.value)
          }
        />

        <Input
          label="Maks. dozvoljeni DTI (%)"
          type="number"
          step="0.01"
          disabled={!isEditing}
          value={maxDtiAllowed}
          onChange={(e) => onChange("root", "max_dti_allowed", e.target.value)}
        />

        <div className="space-y-1.5 text-left">
          <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider block">
            Referentna stopa
          </label>
          {isEditing ? (
            <Select
              label=""
              options={indexRateOptions}
              value={conditions.index_rate_id ?? ""}
              onChange={(e) => {
                const selectedRate = indexRates.find(
                  (rate) => rate.id === e.target.value,
                );
                if (selectedRate) {
                  onChange("conditions", "index_rate_id", selectedRate.id);
                  onChange("conditions", "index_rate_ref", selectedRate);
                }
              }}
            />
          ) : (
            <div className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 flex items-center justify-between font-medium shadow-2xs">
              <span>{conditions.index_rate?.name || "—"}</span>
              {conditions.index_rate?.current_value !== undefined && (
                <span className="text-emerald-700 font-bold">
                  {conditions.index_rate?.current_value}%
                </span>
              )}
            </div>
          )}
        </div>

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
              checked={conditions.is_variable}
              onChange={(e) =>
                onChange("conditions", "is_variable", e.target.checked)
              }
              className="w-4 h-4 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer disabled:opacity-50"
            />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Varijabilna kamatna stopa
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
