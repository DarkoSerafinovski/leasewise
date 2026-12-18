import React from "react";
import { Layers, Check, HelpCircle } from "lucide-react";
import { AVAILABLE_ASSET_CLASSES } from "../types/investments.config";

interface AssetClassesPanelProps {
  selectedAssets: string[];
  isEditing: boolean;
  onToggle: (asset: string) => void;
}

export function AssetClassesPanel({
  selectedAssets,
  isEditing,
  onToggle,
}: AssetClassesPanelProps) {
  return (
    <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4 sticky top-6">
      <h3 className="text-xs uppercase tracking-wider font-black text-slate-400 flex items-center gap-2">
        <Layers className="h-4 w-4 text-emerald-400" /> Preferirane Klase
        Imovine
      </h3>
      <p className="text-[11px] text-slate-500 leading-normal">
        Označite tipove osnovnih sredstava koje želite da algoritam
        prioritetizuje prilikom slanja ponuda.
      </p>

      <div className="space-y-2 pt-2">
        {AVAILABLE_ASSET_CLASSES.map((asset) => {
          const isChecked = selectedAssets.includes(asset);
          return (
            <button
              key={asset}
              type="button"
              disabled={!isEditing}
              onClick={() => onToggle(asset)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                isChecked
                  ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                  : "bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800"
              } disabled:opacity-90 disabled:cursor-default`}
            >
              <span className="truncate pr-2">{asset}</span>
              {isChecked && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-slate-950 border border-slate-900 flex gap-2.5 items-start mt-4">
        <HelpCircle className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-500 leading-normal">
          Kombinacija{" "}
          <span className="text-slate-300 font-medium">
            Tolerancije na rizik
          </span>{" "}
          i <span className="text-slate-300 font-medium">Klase imovine</span>{" "}
          formira skor koji automatski odobrava ili odbija lizing simulacije u
          realnom vremenu.
        </p>
      </div>
    </div>
  );
}
