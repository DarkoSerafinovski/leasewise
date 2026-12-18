"use client";

import React from "react";
import {
  formatKeyLabel,
  formatValue,
  translationMap,
} from "@/features/simulation-result/utils/simulationFormatters";

interface SimulationResultsGridProps {
  result: Record<string, unknown>;
}

export const SimulationResultsGrid: React.FC<SimulationResultsGridProps> = ({
  result,
}) => {
  if (!result) return null;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6 shadow-sm text-slate-900">
      <h3 className="text-xl font-bold text-slate-900 tracking-tight border-b border-slate-200 pb-3.5">
        Rezultati simulacije
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(result).map(([key, value]) => {
          if (
            key === "id" ||
            key === "simulationId" ||
            key === "message" ||
            (typeof value === "object" && value !== null)
          ) {
            return null;
          }

          const label = translationMap[key] || formatKeyLabel(key);

          const isAdvantage =
            key === "netBenefit" || key === "netFinancialAdvantage";
          const numericVal = Number(value);

          let textColor = "text-slate-900";
          if (isAdvantage && !isNaN(numericVal)) {
            if (numericVal > 0) textColor = "text-emerald-700";
            else if (numericVal < 0) textColor = "text-rose-700";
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
