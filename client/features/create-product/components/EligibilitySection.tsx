"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export interface EligibilityRuleInput {
  asset_type: string;
  min_asset_value?: number;
  max_asset_value?: number;
  max_asset_age?: number;
  is_allowed: boolean;
}

interface EligibilitySectionProps {
  eligibility: EligibilityRuleInput[];
  onChange: (eligibility: EligibilityRuleInput[]) => void;
  isEditing?: boolean;
}

const ALL_ASSET_TYPES = [
  { value: "vehicle", label: "Vozilo (Vehicle)" },
  { value: "property", label: "Nekretnina (Property)" },
];

export function EligibilitySection({
  eligibility,
  onChange,
  isEditing = true,
}: EligibilitySectionProps) {
  const handleAddRule = () => {
    const selectedTypes = eligibility.map((r) => r.asset_type);
    const nextAvailableType =
      ALL_ASSET_TYPES.find((t) => !selectedTypes.includes(t.value))?.value ||
      "";

    onChange([
      ...eligibility,
      {
        asset_type: nextAvailableType,
        min_asset_value: undefined,
        max_asset_value: undefined,
        max_asset_age: undefined,
        is_allowed: true,
      },
    ]);
  };

  const handleRemoveRule = (index: number) => {
    const updated = eligibility.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleRuleChange = <K extends keyof EligibilityRuleInput>(
    index: number,
    field: K,
    value: EligibilityRuleInput[K],
  ) => {
    const updated = [...eligibility];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    onChange(updated);
  };

  const canAddMore = eligibility.length < ALL_ASSET_TYPES.length;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Pravila eligibilnosti imovine
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Definišite uslove i ograničenja za različite tipove imovine koji se
            finansiraju.
          </p>
        </div>
        {isEditing && canAddMore && (
          <button
            type="button"
            onClick={handleAddRule}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Dodaj pravilo
          </button>
        )}
      </div>

      {eligibility.length === 0 ? (
        <div className="text-center py-8 bg-slate-50 border border-dashed border-slate-300 rounded-xl">
          <p className="text-xs text-slate-600 font-medium">
            Nema unetih pravila eligibilnosti. Kliknite na dugme iznad da dodate
            pravilo.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {eligibility.map((rule, index) => {
            const availableOptions = [
              { value: "", label: "Izaberite tip imovine", disabled: true },
              ...ALL_ASSET_TYPES.map((type) => ({
                ...type,
                disabled: eligibility.some(
                  (r, i) => i !== index && r.asset_type === type.value,
                ),
              })),
            ];

            return (
              <div
                key={index}
                className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-4 relative shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="w-full sm:w-1/2">
                    <Select
                      label={`Tip imovine #${index + 1}`}
                      disabled={!isEditing}
                      value={rule.asset_type}
                      onChange={(e) =>
                        handleRuleChange(index, "asset_type", e.target.value)
                      }
                      options={availableOptions}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-4 sm:pt-5">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        disabled={!isEditing}
                        checked={rule.is_allowed}
                        onChange={(e) =>
                          handleRuleChange(
                            index,
                            "is_allowed",
                            e.target.checked,
                          )
                        }
                        className="w-4 h-4 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer disabled:opacity-50"
                      />
                      <span className="text-xs font-semibold text-slate-700">
                        Dozvoljeno
                      </span>
                    </label>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(index)}
                        className="p-2 text-slate-500 hover:text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
                        title="Ukloni pravilo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Min. vrednost imovine"
                    type="number"
                    step="100"
                    min="0"
                    disabled={!isEditing}
                    value={rule.min_asset_value ?? ""}
                    onChange={(e) =>
                      handleRuleChange(
                        index,
                        "min_asset_value",
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                      )
                    }
                  />

                  <Input
                    label="Max. vrednost imovine"
                    type="number"
                    step="100"
                    min="0"
                    disabled={!isEditing}
                    value={rule.max_asset_value ?? ""}
                    onChange={(e) =>
                      handleRuleChange(
                        index,
                        "max_asset_value",
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                      )
                    }
                  />

                  <Input
                    label="Max. starost imovine (godine)"
                    type="number"
                    min="0"
                    max="30"
                    disabled={!isEditing}
                    value={rule.max_asset_age ?? ""}
                    onChange={(e) =>
                      handleRuleChange(
                        index,
                        "max_asset_age",
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                      )
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
