import React from "react";
import { ExperienceLevel } from "../types/investment-profile";

interface ExperienceSelectorProps {
  selectedId: number;
  experienceLevels: ExperienceLevel[];
  isEditing: boolean;
  onSelect: (id: number) => void;
}

export function ExperienceLevelSelector({
  selectedId,
  experienceLevels,
  isEditing,
  onSelect,
}: ExperienceSelectorProps) {
  return (
    <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
      <h3 className="text-xs uppercase tracking-wider font-black text-slate-400">
        2. Nivo investicionog iskustva
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {experienceLevels.map((lvl) => {
          const isSelected = selectedId === lvl.id;
          return (
            <div
              key={lvl.id}
              onClick={() => isEditing && onSelect(lvl.id)}
              className={`p-4 rounded-xl border text-center transition-all ${
                isSelected
                  ? "bg-slate-900/80 border-blue-500/40"
                  : "bg-slate-950/40 border-slate-900/60 opacity-70"
              } ${isEditing ? "cursor-pointer hover:border-slate-800" : "cursor-default"}`}
            >
              <p className="text-xs font-black text-slate-200">{lvl.name}</p>
              <p className="text-[9px] font-bold uppercase text-slate-500 tracking-wider mt-1">
                Sistemski nivo: {lvl.access_level}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
