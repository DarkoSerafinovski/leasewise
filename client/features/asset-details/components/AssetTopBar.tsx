import React from "react";
import { ArrowLeft, Building2, Car } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface AssetTopBarProps {
  onBack: () => void;
  isProperty: boolean;
}

export const AssetTopBar: React.FC<AssetTopBarProps> = ({
  onBack,
  isProperty,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 text-slate-900">
      <Button
        variant="secondary"
        size="sm"
        onClick={onBack}
        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 shadow-2xs"
      >
        <ArrowLeft size={16} />
        <span>Nazad</span>
      </Button>

      <div className="flex items-center gap-2">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${
            isProperty
              ? "bg-cyan-50 text-cyan-700 border-cyan-200"
              : "bg-purple-50 text-purple-700 border-purple-200"
          }`}
        >
          {isProperty ? <Building2 size={14} /> : <Car size={14} />}
          {isProperty ? "Nekretnina" : "Vozilo"}
        </span>
      </div>
    </div>
  );
};
