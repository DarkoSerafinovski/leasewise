"use client";

import React from "react";
import { Trash2 } from "lucide-react";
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

const ALL_ASSET_TYPES = [{ value: "vehicle", label: "Vozilo" }];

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
    <div className="border-t-2 border-foreground pt-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Pravila za vozila
          </h2>
          <p className="mt-1 text-subtle">
            Definišite uslove i ograničenja za vozila koja se finansiraju.
          </p>
        </div>
        {isEditing && canAddMore && (
          <button
            type="button"
            onClick={handleAddRule}
            className="min-h-11 shrink-0 cursor-pointer self-start border border-input bg-card px-4 font-semibold hover:border-foreground sm:self-auto"
          >
            Dodaj pravilo
          </button>
        )}
      </div>

      {eligibility.length === 0 ? (
        <div className="border-2 border-border p-6">
          <p className="">
            Nema pravila, pa se proizvod ne nudi ni za jedno vozilo.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {eligibility.map((rule, index) => {
            const availableOptions = [
              { value: "", label: "Izaberite", disabled: true },
              ...ALL_ASSET_TYPES.map((type) => ({
                ...type,
                disabled: eligibility.some(
                  (r, i) => i !== index && r.asset_type === type.value,
                ),
              })),
            ];

            return (
              <div key={index} className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="w-full sm:w-1/2">
                    <Select
                      label={"Važi za"}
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
                        className="h-5 w-5 accent-primary cursor-pointer disabled:opacity-50"
                      />
                      <span className="font-semibold">Dozvoljeno</span>
                    </label>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(index)}
                        className="flex h-11 w-11 cursor-pointer items-center justify-center border border-input bg-card hover:border-foreground"
                        aria-label="Uklonite pravilo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Min. vrednost vozila"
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
                    label="Max. vrednost vozila"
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
                    label="Max. starost vozila (godine)"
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
