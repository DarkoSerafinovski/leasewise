import React from "react";
import { Button } from "@/components/ui/Button";

interface PortfolioHeader {
  openCreate?: () => void;
  isSimulationMode: boolean;
}

export function PortfolioHeader({
  openCreate,
  isSimulationMode,
}: PortfolioHeader) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-slate-200 pb-6 mb-6 text-slate-900">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Moji Investicioni Portfoliji
        </h1>

        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Upravljajte svojim portfolijima i alokacijom sredstava.
        </p>
      </div>

      {!isSimulationMode && (
        <Button
          onClick={openCreate}
          className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
        >
          + Novi Portfolio
        </Button>
      )}
    </div>
  );
}
