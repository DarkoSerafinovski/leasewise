import React from "react";
import { Sparkles, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface CalculatorResultsProps {
  estimatedMonthlyRate: number;
  monthlyReturn: number;
  coveragePercentage: number;
  isAssetFree: boolean;
  netMonthlyProfit: number;
  totalLifetimeProfit: number;
  actualNetCost: number;
  budget: number;
  investedCapital: number;
}

const formatCurrency = (val: number) => {
  const rounded = Math.round(val);
  return `${(rounded > 0 ? rounded : 0).toLocaleString("sr-RS")} €`;
};

export function CalculatorResults({
  estimatedMonthlyRate,
  monthlyReturn,
  coveragePercentage,
  isAssetFree,
  netMonthlyProfit,
  totalLifetimeProfit,
  actualNetCost,
  budget,
  investedCapital,
}: CalculatorResultsProps) {
  const totalSavings = budget - (actualNetCost > 0 ? actualNetCost : 0);

  return (
    <>
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3.5 mb-5">
        <div className="grid grid-cols-2 gap-2 border-b border-slate-200 pb-2.5 text-xs">
          <div>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              Mesečna Rata
            </p>
            <p className="text-sm font-bold text-slate-900">
              -{formatCurrency(estimatedMonthlyRate)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              Investicioni Prinos
            </p>
            <p className="text-sm font-bold text-emerald-600">
              +{formatCurrency(monthlyReturn)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-slate-600">
              Investicija pokriva ratu finansiranja:
            </span>
            <span
              className={
                isAssetFree
                  ? "text-teal-700 font-extrabold"
                  : "text-emerald-700 font-bold"
              }
            >
              {coveragePercentage}%
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isAssetFree
                  ? "bg-linear-to-r from-emerald-500 to-teal-500"
                  : "bg-linear-to-r from-emerald-600 to-emerald-500"
              }`}
              style={{ width: `${Math.min(coveragePercentage, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200">
          {isAssetFree ? (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-center space-y-1">
              <p className="text-[10px] uppercase font-bold text-teal-700 tracking-wider flex items-center justify-center gap-1">
                <Sparkles className="h-3 w-3" /> Arbitražni Gral Aktiviran
              </p>
              <p className="text-base font-black text-slate-900">
                Imovina vas košta{" "}
                <span className="text-teal-700">0 € (BESPLATNO)</span>
              </p>
              <p className="text-[11px] text-slate-700">
                Prinos potpuno anulira ratu i ostvaruje neto profit od{" "}
                <strong className="text-teal-700">
                  +{formatCurrency(netMonthlyProfit)}/mes
                </strong>
              </p>
              <div className="text-[9px] text-slate-500 pt-1">
                Ukupan čist profit nakon otplate: +
                {formatCurrency(totalLifetimeProfit)}
              </div>
            </div>
          ) : (
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-2 shadow-2xs">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-slate-500 text-[10px] uppercase font-bold">
                    Stvarna neto cena imovine
                  </p>
                  <p className="text-base font-extrabold text-slate-900">
                    {formatCurrency(actualNetCost)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-emerald-600 font-bold">
                    -{formatCurrency(totalSavings)}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Ušteda kroz Leasewise
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-slate-600 text-center border-t border-slate-100 pt-1.5">
                Zbog investiranja, imovinu vrednu{" "}
                <strong className="text-slate-900">
                  {formatCurrency(budget)}
                </strong>{" "}
                zapravo plaćate samo{" "}
                <strong className="text-slate-900">
                  {formatCurrency(actualNetCost)}
                </strong>
                .
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-[10px] text-slate-600 flex items-center justify-center gap-1.5 bg-slate-50 py-2 rounded-lg border border-slate-200">
          <ShieldAlert className="h-3 w-3 text-emerald-600 shrink-0" />
          <span>
            Slobodan kapital za investiranje:{" "}
            <strong className="text-slate-900">
              {formatCurrency(investedCapital)}
            </strong>
          </span>
        </p>
      </div>
    </>
  );
}
