import React, { useState, useEffect } from "react";
import { Calculator, Calendar, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ValuationResponse } from "../../assets-catalog/types/assets";
import { Input } from "@/components/ui/Input";

interface AssetValuationCardProps {
  assetId: string;
  fetchValuation: (
    id: string,
    targetYear: number,
  ) => Promise<ValuationResponse | null>;
  loading: boolean;
  error: string | null;
  data: ValuationResponse | null;
  assetType?: string;
}

export const AssetValuationCard: React.FC<AssetValuationCardProps> = ({
  assetId,
  fetchValuation,
  loading,
  error,
  data,
  assetType,
}) => {
  const currentYear = new Date().getFullYear();
  const [targetYear, setTargetYear] = useState<number>(currentYear + 2);
  const [validationError, setValidationError] = useState<string | null>(null);

  const maxAllowedYear =
    assetType === "property" ? currentYear + 50 : currentYear + 20;

  useEffect(() => {
    if (assetId) {
      fetchValuation(assetId, targetYear);
    }
  }, [assetId]);

  const handleCalculate = () => {
    if (targetYear < currentYear) {
      setValidationError(
        `Ciljana godina ne može biti u prošlosti (minimum je ${currentYear}).`,
      );
      return;
    }
    if (targetYear > maxAllowedYear) {
      setValidationError(
        `Ciljana godina je previše daleko u budućnosti (maksimum za ovu vrstu imovine je ${maxAllowedYear}).`,
      );
      return;
    }

    setValidationError(null);
    if (assetId) {
      fetchValuation(assetId, targetYear);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm text-slate-900">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Calculator size={18} className="text-emerald-600" />
          Procena vrednosti (Amortizacija)
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row items-end gap-3">
        <div className="w-full sm:max-w-xs">
          <Input
            label="Ciljana godina"
            icon={Calendar}
            type="number"
            min={currentYear}
            max={maxAllowedYear}
            value={targetYear}
            onChange={(e) => {
              setTargetYear(Number(e.target.value));
              setValidationError(null);
            }}
            className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 font-mono"
          />
        </div>

        <div className="w-full sm:w-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCalculate}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 h-[38px] text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white border border-cyan-600 rounded-xl shadow-2xs transition-colors cursor-pointer"
          >
            {loading ? "Računanje..." : "Izračunaj procenu"}
          </Button>
        </div>
      </div>

      {(error || validationError) && (
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl text-xs font-medium text-rose-700">
          {validationError || error}
        </div>
      )}

      {data && (
        <div className="bg-slate-50/70 border border-slate-200 p-5 rounded-xl space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Početna vrednost
              </span>
              <span className="text-sm font-bold text-slate-900 font-mono">
                {data.baseValue?.toLocaleString()} €
              </span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Projektovana ({data.targetYear}.)
              </span>
              <span className="text-sm font-bold text-emerald-700 font-mono">
                {data.projectedValue?.toLocaleString()} €
              </span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Razlika
              </span>
              <span
                className={`text-sm font-bold font-mono flex items-center gap-1 ${
                  data.diff?.isAppreciation
                    ? "text-emerald-700"
                    : "text-rose-700"
                }`}
              >
                {data.diff?.isAppreciation ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}
                {data.diff?.amount?.toLocaleString()} €
              </span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Procenat
              </span>
              <span
                className={`text-sm font-bold font-mono ${
                  data.diff?.isAppreciation
                    ? "text-emerald-700"
                    : "text-rose-700"
                }`}
              >
                {data.diff?.percentage}%
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Kategorija:{" "}
              <strong className="text-slate-900 font-semibold">
                {data.factors?.category}
              </strong>
            </span>
            <span>
              Bonus održavanja:{" "}
              <strong className="text-slate-900 font-semibold">
                {data.factors?.appliedMaintenanceBonus ? "Da" : "Ne"}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
