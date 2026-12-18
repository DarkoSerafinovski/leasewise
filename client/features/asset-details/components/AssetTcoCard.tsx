import React, { useState, useEffect } from "react";
import {
  Calendar,
  TrendingUp,
  Info,
  ArrowUpRight,
  EuroIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TcoResponse } from "../../assets-catalog/types/assets";

interface AssetTcoCardProps {
  assetId: string;
  fetchTco: (id: string, years: number) => Promise<TcoResponse | null>;
  loading: boolean;
  error: string | null;
  data: TcoResponse | null;
  assetType?: string;
}

export const AssetTcoCard: React.FC<AssetTcoCardProps> = ({
  assetId,
  fetchTco,
  loading,
  error,
  data,
  assetType,
}) => {
  const [years, setYears] = useState<number>(3);
  const [validationError, setValidationError] = useState<string | null>(null);

  const maxAllowedYears = assetType === "property" ? 50 : 20;

  useEffect(() => {
    if (assetId) {
      fetchTco(assetId, years);
    }
  }, [assetId]);

  const handleCalculate = () => {
    if (years <= 0) {
      setValidationError("Period mora biti veći od 0 godina.");
      return;
    }
    if (years > maxAllowedYears) {
      setValidationError(
        `Maksimalan period za ovu vrstu imovine je ${maxAllowedYears} godina.`,
      );
      return;
    }

    setValidationError(null);
    if (assetId) {
      fetchTco(assetId, years);
    }
  };

  const isProfitable = data ? data.summary.total_tco < 0 : false;
  const isAppreciating = data
    ? data.value_projection.depreciation_loss < 0
    : false;

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined || value === null) return "0 €";
    const absValue = Math.abs(value);
    const formatted = absValue.toLocaleString();
    return value < 0 ? `- ${formatted} €` : `${formatted} €`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm text-slate-900">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <EuroIcon size={18} className="text-emerald-600" />
          Total Cost of Ownership (TCO)
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row items-end gap-3">
        <div className="w-full sm:max-w-xs">
          <Input
            label="Period (godine)"
            icon={Calendar}
            type="number"
            min={1}
            max={maxAllowedYears}
            value={years}
            onChange={(e) => {
              setYears(Number(e.target.value));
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
            {loading ? "Računanje..." : "Izračunaj TCO"}
          </Button>
        </div>
      </div>

      {(error || validationError) && (
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl text-xs font-medium text-rose-700">
          {validationError || error}
        </div>
      )}

      {data && (
        <div className="space-y-4">
          {isProfitable ? (
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-start gap-3 text-xs text-emerald-800">
              <TrendingUp
                size={16}
                className="text-emerald-600 shrink-0 mt-0.5"
              />
              <div>
                <strong className="block font-semibold mb-0.5 text-emerald-900">
                  Neto dobitak od imovine
                </strong>
                Apreciranjem vrednosti imovine ostvaruje se veći prihod nego što
                iznose ukupni troškovi održavanja i osiguranja.
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex items-start gap-3 text-xs text-slate-600">
              <Info size={16} className="text-slate-500 shrink-0 mt-0.5" />
              <div>
                Prikazuje ukupan trošak držanja imovine (zbir
                amortizacije/gubitka vrednosti i operativnih troškova) u evrima
                (€).
              </div>
            </div>
          )}

          {/* Summary Box */}
          <div className="bg-slate-50/70 border border-slate-200 p-5 rounded-xl space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {isProfitable
                    ? `Neto dobitak (${data.summary.period_years} god.)`
                    : `Ukupan TCO (${data.summary.period_years} god.)`}
                </span>
                <span
                  className={`text-sm font-bold font-mono flex items-center gap-1.5 ${
                    isProfitable ? "text-emerald-700" : "text-slate-900"
                  }`}
                >
                  {isProfitable ? (
                    <ArrowUpRight size={14} className="text-emerald-600" />
                  ) : null}
                  {formatCurrency(Math.abs(data.summary.total_tco))}
                </span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {isProfitable ? "Mesečni neto prihod" : "Mesečni prosek"}
                </span>
                <span
                  className={`text-sm font-bold font-mono flex items-center gap-1.5 ${
                    isProfitable ? "text-emerald-700" : "text-slate-900"
                  }`}
                >
                  {isProfitable ? (
                    <ArrowUpRight size={14} className="text-emerald-600" />
                  ) : null}
                  {formatCurrency(Math.abs(data.summary.monthly_avg))}
                </span>
              </div>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="space-y-3">
            <div className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl space-y-2 w-full">
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Projekcija vrednosti
              </span>
              <div className="space-y-1.5 text-xs text-slate-700 font-mono">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">Početna:</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(data.value_projection.initial_value)}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">Buduća:</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(data.value_projection.future_value)}
                  </span>
                </div>
                <div
                  className={`flex justify-between items-center gap-2 font-semibold ${
                    isAppreciating ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  <span className="text-slate-500 font-normal">
                    {isAppreciating
                      ? "Rast (aprecijacija):"
                      : "Gubitak (deprecijacija):"}
                  </span>
                  <span>
                    {formatCurrency(
                      Math.abs(data.value_projection.depreciation_loss),
                    )}{" "}
                    ({Math.abs(data.value_projection.loss_percentage)}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl space-y-2 w-full">
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Operativni troškovi
              </span>
              <div className="space-y-1.5 text-xs text-slate-700 font-mono">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">
                    Održavanje i osiguranje:
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(
                      data.operating_costs.total_maintenance_and_insurance,
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">
                    Mesečni trošak držanja:
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(data.operating_costs.monthly_holding_cost)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Tržišna kategorija:{" "}
              <strong className="text-slate-900 font-semibold">
                {data.factors?.market_category}
              </strong>
            </span>
            <span>
              Bonus održavanja:{" "}
              <strong className="text-slate-900 font-semibold">
                {data.factors?.maintenance_bonus_applied ? "Da" : "Ne"}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
