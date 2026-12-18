"use client";

import React from "react";
import { Car, Home, Percent, Calendar, TrendingUp } from "lucide-react";
import { CalculatorResults } from "./CalculatorResults";
import { BaseSlider } from "@/components/ui/BaseSlider";
import { RiskProfile, useMiniCalculator } from "../hooks/useMiniCalculator";

const formatCurrency = (val: number) =>
  `${Math.round(val).toLocaleString("sr-RS")} €`;

export default function MiniCalculator() {
  const calc = useMiniCalculator();
  const isVehicle = calc.assetType === "vehicle";

  const budgetConfig = isVehicle
    ? { min: 15000, max: 150000, step: 2500 }
    : { min: 60000, max: 500000, step: 10000 };

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-lg text-slate-900">
      <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 mb-5">
        <button
          onClick={() => calc.handleTypeChange("vehicle")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
            isVehicle
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Car className="h-3.5 w-3.5" />
          Vozila
        </button>
        <button
          onClick={() => calc.handleTypeChange("property")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
            !isVehicle
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Home className="h-3.5 w-3.5" />
          Nekretnine
        </button>
      </div>

      <div className="space-y-4 mb-5">
        <BaseSlider
          label="Vrednost imovine"
          displayValue={formatCurrency(calc.budget)}
          min={budgetConfig.min}
          max={budgetConfig.max}
          step={budgetConfig.step}
          value={calc.budget}
          onChange={calc.setBudget}
        />

        <BaseSlider
          label="Učešće"
          icon={<Percent className="h-3 w-3 text-slate-400" />}
          displayValue={`${calc.downPaymentPercent}% (${formatCurrency(calc.downPaymentAmount)})`}
          min={10}
          max={50}
          step={5}
          value={calc.downPaymentPercent}
          onChange={calc.setDownPaymentPercent}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-slate-600 flex items-center gap-1">
              <Calendar className="h-3 w-3 text-slate-400" /> Period otplate
            </label>
            <select
              value={calc.term}
              onChange={(e) => calc.setTerm(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              {isVehicle ? (
                <>
                  <option value={36}>36 meseci (3 god)</option>
                  <option value={48}>48 meseci (4 god)</option>
                  <option value={60}>60 meseci (5 god)</option>
                </>
              ) : (
                <>
                  <option value={120}>120 meseci (10 god)</option>
                  <option value={180}>180 meseci (15 god)</option>
                  <option value={240}>240 meseci (20 god)</option>
                </>
              )}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-slate-600 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-slate-400" /> Strategija
              prinosa
            </label>
            <select
              value={calc.riskProfile}
              onChange={(e) =>
                calc.setRiskProfile(e.target.value as RiskProfile)
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="safe">Konzervativna (4.5%)</option>
              <option value="balanced">Balansirana (8.0%)</option>
              <option value="growth">Agresivna (12.0%)</option>
            </select>
          </div>
        </div>
      </div>

      <CalculatorResults {...calc} />
    </div>
  );
}
