"use client";

import React from "react";
import {
  formatKeyLabel,
  formatValue,
  translationMap,
} from "@/features/simulation-result/utils/simulationFormatters";

interface SelfFundingSectionProps {
  program: Record<string, unknown>;
}

export const SelfFundingSection: React.FC<SelfFundingSectionProps> = ({
  program,
}) => {
  if (!program) return null;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6 shadow-sm text-slate-900">
      <div className="border-b border-slate-200 pb-3.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 block mb-1">
          Self-Funding program
        </span>
        <h3 className="text-xl font-bold text-slate-900 tracking-tight">
          Detalji samofinansiranja
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(program).map(([key, value]) => {
          if (
            key === "id" ||
            key === "simulationId" ||
            key === "simulation_id" ||
            (typeof value === "object" && value !== null)
          ) {
            return null;
          }

          const label = translationMap[key] || formatKeyLabel(key);
          const numericValue = Number(value);

          let textColor = "text-slate-900";
          if (!isNaN(numericValue) && numericValue !== 0) {
            const lowerKey = key.toLowerCase();
            if (
              lowerKey.includes("earning") ||
              lowerKey.includes("worth") ||
              lowerKey.includes("benefit") ||
              lowerKey.includes("profit")
            ) {
              textColor =
                numericValue > 0 ? "text-emerald-700" : "text-rose-700";
            }
          }

          return (
            <div
              key={key}
              className="bg-slate-50/80 border border-slate-200 p-4 rounded-xl space-y-1 shadow-2xs hover:border-slate-300 transition-colors"
            >
              <span className="text-xs font-medium text-slate-500 block">
                {label}
              </span>
              <span className={`text-base font-bold ${textColor}`}>
                {formatValue(key, value)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
