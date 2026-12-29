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
    <div className="rounded-2xl bg-card border border-border p-6 space-y-6 text-foreground">
      <h3 className="text-xl font-bold text-foreground tracking-tight border-b border-border pb-3.5">
        Rezultati simulacije
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(result).map(([key, value]) => {
          if (
            key === "id" ||
            key === "simulationId" ||
            key === "message" ||
            // i null: starije simulacije nemaju sve analize
            typeof value === "object"
          ) {
            return null;
          }

          const label = translationMap[key] || formatKeyLabel(key);

          const isAdvantage =
            key === "netBenefit" || key === "netFinancialAdvantage";
          const numericVal = Number(value);

          let textColor = "text-foreground";
          if (isAdvantage && !isNaN(numericVal)) {
            if (numericVal > 0) textColor = "text-success";
            else if (numericVal < 0) textColor = "text-danger";
          }

          return (
            <div
              key={key}
              className="bg-muted/80 border border-border p-4 rounded-xl space-y-1 hover:border-input transition-colors"
            >
              <span className="text-xs font-medium text-muted-foreground block">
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
