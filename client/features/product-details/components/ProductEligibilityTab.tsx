"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { EligibilityRule } from "../types/product-details-types";

interface ProductEligibilityTabProps {
  eligibilityRules: EligibilityRule[];
  isEditing: boolean;
  onChange: (
    index: number,
    field: keyof EligibilityRule,
    value: string | number | boolean,
  ) => void;
}

export function ProductEligibilityTab({
  eligibilityRules,
  isEditing,
  onChange,
}: ProductEligibilityTabProps) {
  const assetTypeLabels: Record<string, string> = {
    vehicle: "Vozilo",
    property: "Nekretnina",
  };

  return (
    <div className="space-y-6 text-slate-900">
      {eligibilityRules.map((rule, index) => (
        <div
          key={rule.id}
          className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <h3 className="text-lg font-bold text-slate-900">
              {assetTypeLabels[rule.asset_type] || rule.asset_type}
            </h3>

            {isEditing ? (
              <label className="flex items-center gap-2.5 cursor-pointer bg-slate-50/70 px-3.5 py-1.5 rounded-xl border border-slate-300 text-xs select-none shadow-2xs">
                <input
                  type="checkbox"
                  checked={rule.is_allowed}
                  onChange={(e) =>
                    onChange(index, "is_allowed", e.target.checked)
                  }
                  className="w-4 h-4 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer"
                />
                <span
                  className={
                    rule.is_allowed
                      ? "text-emerald-700 font-bold"
                      : "text-rose-700 font-bold"
                  }
                >
                  {rule.is_allowed ? "Dozvoljeno" : "Zabranjeno"}
                </span>
              </label>
            ) : (
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  rule.is_allowed
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {rule.is_allowed ? "Dozvoljeno" : "Zabranjeno"}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Input
              label="Minimalna vrednost imovine"
              type="number"
              step="0.01"
              disabled={!isEditing}
              value={rule.min_asset_value}
              onChange={(e) =>
                onChange(index, "min_asset_value", e.target.value)
              }
            />

            <Input
              label="Maksimalna vrednost imovine"
              type="number"
              step="0.01"
              disabled={!isEditing}
              value={rule.max_asset_value}
              onChange={(e) =>
                onChange(index, "max_asset_value", e.target.value)
              }
            />

            <Input
              label="Maks. starost imovine (godine)"
              type="number"
              disabled={!isEditing}
              value={rule.max_asset_age}
              onChange={(e) =>
                onChange(index, "max_asset_age", Number(e.target.value))
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}
