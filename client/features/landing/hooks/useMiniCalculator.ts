"use client";

import { useState } from "react";

export type AssetType = "vehicle" | "property";
export type RiskProfile = "safe" | "balanced" | "growth";

export const RETURN_RATES: Record<RiskProfile, number> = {
  safe: 0.045,
  balanced: 0.08,
  growth: 0.12,
};

export const LENDING_INTEREST_RATE = 0.055;

export function useMiniCalculator() {
  const [assetType, setAssetType] = useState<AssetType>("vehicle");
  const [budget, setBudget] = useState<number>(40000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [term, setTerm] = useState<number>(60);
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("balanced");

  const handleTypeChange = (type: AssetType) => {
    setAssetType(type);
    setBudget(type === "vehicle" ? 40000 : 150000);
    setTerm(type === "vehicle" ? 60 : 180);
  };
  const downPaymentAmount = budget * (downPaymentPercent / 100);
  const investedCapital = budget - downPaymentAmount;

  const annualReturnRate = RETURN_RATES[riskProfile];
  const monthlyReturn = (investedCapital * annualReturnRate) / 12;

  const loanAmount = budget - downPaymentAmount;
  const monthlyInterestRate = LENDING_INTEREST_RATE / 12;

  const estimatedMonthlyRate =
    loanAmount > 0
      ? (loanAmount *
          monthlyInterestRate *
          Math.pow(1 + monthlyInterestRate, term)) /
        (Math.pow(1 + monthlyInterestRate, term) - 1)
      : 0;

  const coveragePercentage =
    estimatedMonthlyRate > 0
      ? Math.round((monthlyReturn / estimatedMonthlyRate) * 100)
      : 0;

  const totalPaidToLending = downPaymentAmount + estimatedMonthlyRate * term;
  const totalEarnedFromInvestments = monthlyReturn * term;
  const actualNetCost = totalPaidToLending - totalEarnedFromInvestments;

  const isAssetFree = monthlyReturn > estimatedMonthlyRate;
  const netMonthlyProfit = monthlyReturn - estimatedMonthlyRate;
  const totalLifetimeProfit = totalEarnedFromInvestments - totalPaidToLending;

  return {
    assetType,
    budget,
    downPaymentPercent,
    term,
    riskProfile,
    setBudget,
    setDownPaymentPercent,
    setTerm,
    setRiskProfile,
    handleTypeChange,

    downPaymentAmount,
    investedCapital,
    estimatedMonthlyRate,
    monthlyReturn,
    coveragePercentage,
    actualNetCost,
    isAssetFree,
    netMonthlyProfit,
    totalLifetimeProfit,
  };
}
