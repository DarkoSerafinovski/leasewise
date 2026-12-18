"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  formatKeyLabel,
  formatValue,
} from "@/features/simulation-result/utils/simulationFormatters";
import { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";

interface SimulationCardProps {
  item: SimulationItemResponse;
}

export const SimulationCard: React.FC<SimulationCardProps> = ({ item }) => {
  const router = useRouter();

  const basePriceFormatted = Number(item.result.assetPrice).toLocaleString(
    "sr-RS",
  );
  const netAdvantageValue = Number(item.result?.netBenefit ?? 0);

  const getNetAdvantageColor = (val: number) => {
    if (val > 0) return "text-emerald-700";
    if (val < 0) return "text-rose-700";
    return "text-slate-900";
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-slate-300 flex flex-col justify-between space-y-6 transition-all text-slate-900">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 capitalize">
            {item.simulationType === "financed"
              ? "Finansirani scenario"
              : "Samoodrzivi scenario"}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {new Date(item.createdAt).toLocaleDateString("sr-RS")}
          </span>
        </div>

        <h3 className="text-xl font-bold text-slate-900 tracking-tight">
          {item.asset.name}
        </h3>
        <p className="text-xs text-slate-600">
          Puna cena imovine:{" "}
          <span className="text-slate-900 font-semibold">
            {basePriceFormatted} {item.asset.currency}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200">
        <div>
          <span className="text-[11px] font-medium text-slate-500 block">
            {formatKeyLabel("monthlyPayment")}
          </span>
          <span className="text-sm font-bold text-slate-900">
            {formatValue("monthlyPayment", Number(item.result?.monthlyPayment))}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium text-slate-500 block">
            {formatKeyLabel("netBenefit")}
          </span>
          <span
            className={`text-sm font-bold ${getNetAdvantageColor(netAdvantageValue)}`}
          >
            {formatValue("netBenefit", netAdvantageValue)}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium text-slate-500 block">
            Učešće
          </span>
          <span className="text-sm font-semibold text-slate-800">
            {item.down_payment_pct}%
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium text-slate-500 block">
            Rok otplate
          </span>
          <span className="text-sm font-semibold text-slate-800">
            {item.loanTermMonths} meseci
          </span>
        </div>
      </div>

      <div className="pt-1">
        <button
          type="button"
          onClick={() => router.push(`/simulations/${item.id}`)}
          className="w-full rounded-xl bg-white border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors text-center shadow-2xs cursor-pointer"
        >
          Pregled detalja
        </button>
      </div>
    </div>
  );
};
