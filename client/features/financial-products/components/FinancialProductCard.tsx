"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { FinancialProductSummary } from "../types/financialProductsTypes";
import Image from "next/image";

interface FinancialProductCardProps {
  product: FinancialProductSummary;
  inCatalog: boolean;
  onSelect: () => void;
}

export function FinancialProductCard({
  product,
  inCatalog,
  onSelect,
}: FinancialProductCardProps) {
  const router = useRouter();

  const productTypeLabels: Record<string, string> = {
    FINANCIAL_LEASE: "Finansijski lizing",
    OPERATING_LEASE: "Operativni lizing",
    CASH_LOAN: "Keš kredit",
    MORTGAGE: "Stambeni kredit",
  };

  const assetTypeLabels: Record<string, string> = {
    vehicle: "Vozilo",
    property: "Nekretnina",
  };

  const handleCardClick = () => {
    if (inCatalog) {
      onSelect();
    } else {
      router.push(`/admin/financial-products/${product.id}`);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between text-slate-900"
    >
      <div>
        {/* Header kartice */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            {product.provider?.logo_url ? (
              <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-50 border border-slate-200 shrink-0">
                <Image
                  src={product.provider.logo_url}
                  alt={product.provider.name}
                  fill
                  sizes="44px"
                  className="object-contain p-1"
                />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-sm border border-slate-200 shrink-0">
                {product.provider?.name?.charAt(0) || "P"}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-slate-900 font-bold text-sm group-hover:text-cyan-700 transition-colors line-clamp-1">
                {product.provider?.name || "Nepoznat provajder"}
              </h3>
              <span className="text-[11px] text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded border border-slate-200 inline-block mt-0.5 truncate">
                {productTypeLabels[product.product_type] ||
                  product.product_type}
              </span>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${
              product.is_active
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-rose-50 text-rose-700 border-rose-200"
            }`}
          >
            {product.is_active ? "Aktivan" : "Neaktivan"}
          </span>
        </div>

        {/* Parametri u 2 čista reda/kolone da se ne sudaraju */}
        <div className="grid grid-cols-2 gap-2.5 py-3 px-3.5 bg-slate-50/70 rounded-xl border border-slate-200 my-3 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Nominalna stopa
            </span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              {product.conditions?.nominal_interest_rate}%
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              EKS
            </span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              {product.conditions?.effective_interest_rate}%
            </span>
          </div>
          <div className="pt-2 border-t border-slate-200">
            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Maks. rok otplate
            </span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              {product.conditions?.max_tenure_months} mes.
            </span>
          </div>
          <div className="pt-2 border-t border-slate-200">
            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Min. učešće
            </span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              {product.conditions?.min_down_payment_pct}%
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 mt-1">
        <div className="flex flex-wrap gap-1 items-center">
          <span className="text-[10px] text-slate-500 font-semibold">
            Imovina:
          </span>
          {product.eligibility_rules?.map((rule) => (
            <span
              key={rule.id}
              className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${
                rule.is_allowed
                  ? "bg-cyan-50 text-cyan-700 border-cyan-200"
                  : "bg-slate-100 text-slate-400 border-slate-200 line-through"
              }`}
            >
              {assetTypeLabels[rule.asset_type] || rule.asset_type}
            </span>
          ))}
        </div>

        <span className="text-xs font-semibold text-cyan-700 group-hover:translate-x-1 transition-transform shrink-0">
          Detaljnije &rarr;
        </span>
      </div>
    </div>
  );
}
