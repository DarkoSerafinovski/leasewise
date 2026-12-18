"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  IndexRateRef,
  ProductConditions,
} from "../../product-details/types/product-details-types";

interface ConditionsSectionProps {
  conditions: ProductConditions;
  indexRates: IndexRateRef[];
  onChange: <K extends keyof ProductConditions>(
    field: K,
    value: ProductConditions[K],
  ) => void;
  isEditing?: boolean;
}

export function ConditionsSection({
  conditions,
  indexRates,
  onChange,
  isEditing = true,
}: ConditionsSectionProps) {
  const indexRateOptions = [
    { value: "", label: "Izaberite referentnu stopu", disabled: true },
    ...indexRates.map((rate) => ({
      value: rate.id,
      label: `${rate.name} (${rate.current_value}%)`,
    })),
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm text-slate-900">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Uslovi finansiranja
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Unesite kamatne stope, naknade, učešće i ostale parametre uslova.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Input
          label="Nominalna kamatna stopa (%)"
          type="number"
          step="0.01"
          min="0"
          max="100"
          disabled={!isEditing}
          value={conditions.nominal_interest_rate}
          onChange={(e) =>
            onChange("nominal_interest_rate", Number(e.target.value))
          }
        />

        <Input
          label="Efektivna kamatna stopa (%)"
          type="number"
          step="0.01"
          min="0"
          max="100"
          disabled={!isEditing}
          value={conditions.effective_interest_rate}
          onChange={(e) =>
            onChange("effective_interest_rate", Number(e.target.value))
          }
        />

        <Input
          label="Maksimalni rok otplate (meseci)"
          type="number"
          min="1"
          max="120"
          disabled={!isEditing}
          value={conditions.max_tenure_months}
          onChange={(e) =>
            onChange("max_tenure_months", Number(e.target.value))
          }
        />

        <Input
          label="Minimalno učešće (%)"
          type="number"
          step="0.01"
          min="0"
          max="100"
          disabled={!isEditing}
          value={conditions.min_down_payment_pct}
          onChange={(e) =>
            onChange("min_down_payment_pct", Number(e.target.value))
          }
        />

        <Input
          label="Marža (%)"
          type="number"
          step="0.01"
          min="0"
          max="20"
          disabled={!isEditing}
          value={conditions.margin ?? ""}
          onChange={(e) =>
            onChange(
              "margin",
              e.target.value === "" ? undefined : Number(e.target.value),
            )
          }
        />

        <Input
          label="Procenat naknade za obradu (%)"
          type="number"
          step="0.01"
          min="0"
          max="10"
          disabled={!isEditing}
          value={conditions.processing_fee_pct ?? ""}
          onChange={(e) =>
            onChange(
              "processing_fee_pct",
              e.target.value === "" ? undefined : Number(e.target.value),
            )
          }
        />

        <Input
          label="Rezidualna vrednost (%)"
          type="number"
          step="0.01"
          min="0"
          max="100"
          disabled={!isEditing}
          value={conditions.residual_value_pct ?? ""}
          onChange={(e) =>
            onChange(
              "residual_value_pct",
              e.target.value === "" ? undefined : Number(e.target.value),
            )
          }
        />

        <Select
          label="Referentna stopa (Index Rate)"
          disabled={!isEditing || !conditions.is_variable}
          value={conditions.index_rate_id ?? ""}
          onChange={(e) =>
            onChange(
              "index_rate_id",
              e.target.value === "" ? null : e.target.value,
            )
          }
          options={indexRateOptions}
        />

        <div className="space-y-1.5 flex flex-col justify-end">
          <label className="flex items-center gap-2.5 cursor-pointer py-2 select-none">
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={conditions.is_variable}
              onChange={(e) => {
                const checked = e.target.checked;
                onChange("is_variable", checked);
                if (!checked) {
                  onChange("index_rate_id", null);
                }
              }}
              className="w-4 h-4 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer disabled:opacity-50"
            />
            <span className="text-xs font-semibold text-slate-700">
              Varijabilna kamatna stopa
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
