"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TrendingUp, Plus } from "lucide-react";

interface CreateMarketDepreciationFormProps {
  onCreateCategory: (dto: {
    category_name: string;
    year_1_pct: number;
    annual_avg_pct: number;
    is_appreciation: boolean;
  }) => Promise<void> | void;
  loading?: boolean;
}

export const CreateMarketDepreciationForm: React.FC<
  CreateMarketDepreciationFormProps
> = ({ onCreateCategory, loading = false }) => {
  const [categoryName, setCategoryName] = useState("");
  const [year1Pct, setYear1Pct] = useState("");
  const [annualAvgPct, setAnnualAvgPct] = useState("");
  const [isAppreciation, setIsAppreciation] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    const y1 = parseFloat(year1Pct);
    const avg = parseFloat(annualAvgPct);

    if (isNaN(y1) || isNaN(avg)) return;

    await onCreateCategory({
      category_name: categoryName.trim(),
      year_1_pct: y1,
      annual_avg_pct: avg,
      is_appreciation: isAppreciation,
    });

    // Reset forme
    setCategoryName("");
    setYear1Pct("");
    setAnnualAvgPct("");
    setIsAppreciation(false);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 text-slate-900">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-cyan-600" />
          Nova kategorija amortizacije
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Definišite pravila opadanja ili rasta vrednosti imovine po
          kategorijama (vrednosti od 0 do 1, npr. 0.15 za 15%).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Naziv kategorije *"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="npr. Luksuzni automobili, Nekretnine..."
            required
          />

          <Input
            label="Proc. 1. godina (0 - 1) *"
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={year1Pct}
            onChange={(e) => setYear1Pct(e.target.value)}
            placeholder="npr. 0.15"
            required
          />

          <Input
            label="Godišnji prosek (0 - 1) *"
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={annualAvgPct}
            onChange={(e) => setAnnualAvgPct(e.target.value)}
            placeholder="npr. 0.05"
            required
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            id="isAppreciation"
            checked={isAppreciation}
            onChange={(e) => setIsAppreciation(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 bg-white text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer"
          />
          <label
            htmlFor="isAppreciation"
            className="text-sm font-medium text-slate-700 cursor-pointer select-none"
          >
            Rast vrednosti (Aprecijacija umesto amortizacije)
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={
              loading || !categoryName.trim() || !year1Pct || !annualAvgPct
            }
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>{loading ? "Kreiranje..." : "Kreiraj kategoriju"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
