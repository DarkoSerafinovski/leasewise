import React from "react";
import { RiskTolerance } from "../types/investment-profile";

interface RiskSelectorProps {
  selectedId: number;
  riskLevels: RiskTolerance[];
  isEditing: boolean;
  onSelect: (id: number) => void;
}

export function RiskToleranceSelector({
  selectedId,
  riskLevels,
  isEditing,
  onSelect,
}: RiskSelectorProps) {
  return (
    <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
      <h3 className="text-xs uppercase tracking-wider font-black text-slate-400">
        1. Tolerancija na rizik
      </h3>
      <div className="grid grid-cols-1 gap-3">
        {riskLevels.map((risk) => {
          const isSelected = selectedId === risk.id;
          return (
            <div
              key={risk.id}
              onClick={() => isEditing && onSelect(risk.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                isSelected
                  ? "bg-slate-900/80 border-emerald-500/40 ring-1 ring-emerald-500/10"
                  : "bg-slate-950/40 border-slate-900/60 opacity-80"
              } ${isEditing ? "cursor-pointer hover:border-slate-800" : "cursor-default"}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-black text-slate-200">{risk.name}</p>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    isSelected
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-slate-900 text-slate-500"
                  }`}
                >
                  Score: {risk.max_risk_score}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-medium">
                {risk.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
