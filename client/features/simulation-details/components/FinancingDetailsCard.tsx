"use client";

import React from "react";
import { FinancialProductType } from "../types/financialProduct";
import Link from "next/link";
interface FinancingDetailsCardProps {
  assetId: string;
  product: {
    id: string;
    provider_id: string;
    product_type: string;
    max_dti_allowed: string;
    currency: string;
    is_active: boolean;
  };
  simulationType: string;
}

export const FinancingDetailsCard: React.FC<FinancingDetailsCardProps> = ({
  assetId,
  product,
  simulationType,
}) => {
  const translatedProductType =
    FinancialProductType[
      product.product_type as keyof typeof FinancialProductType
    ] || product.product_type;

  const dtiPercentage = (Number(product.max_dti_allowed) * 100).toFixed(0);

  return (
    <Link
      href={`/assets/${assetId}/financing/${product.id}`}
      className="block rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm transition-all duration-200 hover:border-cyan-600/50 hover:shadow-md group text-slate-900"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 group-hover:text-cyan-800 transition-colors">
          Finansiranje
        </span>
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${
            product.is_active
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-slate-100 text-slate-600 border border-slate-200"
          }`}
        >
          {product.is_active ? "Aktivan proizvod" : "Neaktivan"}
        </span>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
          {translatedProductType}
        </h3>
      </div>

      <div className="text-sm text-slate-600 space-y-1.5 pt-2.5 border-t border-slate-200">
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Scenario:</span>
          <span className="capitalize font-semibold text-slate-900">
            {simulationType === "financed" ? "Finansirani" : "Samoodrživi"}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Maks. DTI dozvoljen:</span>
          <span className="font-semibold text-slate-900">{dtiPercentage}%</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Valuta proizvoda:</span>
          <span className="font-semibold text-slate-900">
            {product.currency}
          </span>
        </div>
      </div>
    </Link>
  );
};
