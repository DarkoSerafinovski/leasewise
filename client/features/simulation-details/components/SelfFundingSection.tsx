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
    <div className="rounded-2xl bg-card border border-border p-6 space-y-6 text-foreground">
      <div className="border-b border-border pb-3.5">
        <span className="text-xs font-bold text-info block mb-1">
          Self-Funding program
        </span>
        <h3 className="text-xl font-bold text-foreground tracking-tight">
          Detalji samofinansiranja
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(program).map(([key, value]) => {
          if (
            key === "id" ||
            key === "simulationId" ||
            key === "simulation_id" ||
            // i null: starije simulacije nemaju sve analize
            typeof value === "object"
          ) {
            return null;
          }

          const label = translationMap[key] || formatKeyLabel(key);
          const numericValue = Number(value);

          let textColor = "text-foreground";
          if (!isNaN(numericValue) && numericValue !== 0) {
            const lowerKey = key.toLowerCase();
            if (
              lowerKey.includes("earning") ||
              lowerKey.includes("worth") ||
              lowerKey.includes("benefit") ||
              lowerKey.includes("profit")
            ) {
              textColor = numericValue > 0 ? "text-success" : "text-danger";
            }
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
