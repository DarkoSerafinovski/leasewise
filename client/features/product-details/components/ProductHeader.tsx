"use client";

import React from "react";
import Image from "next/image";
import { FinancialProductDetails } from "../types/product-details-types";
import { Button } from "@/components/ui/Button";
import { ExternalLink } from "lucide-react";

interface ProductHeaderProps {
  product: FinancialProductDetails;
  isEditing: boolean;
  isAdmin: boolean;
  onToggleEdit: () => void;
  onSave: () => void;
  onChange: (field: string, value: string | number | boolean) => void;
}

export function ProductHeader({
  product,
  isEditing,
  isAdmin,
  onToggleEdit,
  onSave,
  onChange,
}: ProductHeaderProps) {
  const productTypeLabels: Record<string, string> = {
    FINANCIAL_LEASE: "Finansijski lizing",
    OPERATING_LEASE: "Operativni lizing",
    CASH_LOAN: "Keš kredit",
    MORTGAGE: "Stambeni kredit",
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm text-slate-900">
      <div className="flex items-center gap-4 min-w-0">
        {product.provider?.logo_url ? (
          <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 shrink-0">
            <Image
              src={product.provider.logo_url}
              alt={product.provider.name}
              fill
              sizes="56px"
              className="object-contain p-2"
            />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-lg border border-slate-200 shrink-0">
            {product.provider?.name?.charAt(0) || "P"}
          </div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">
              {product.provider?.name}
            </h1>
            {product.provider?.website && (
              <a
                href={product.provider.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-cyan-700 transition-colors p-1 rounded-lg hover:bg-slate-100"
                title="Poseti sajt provajdera"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {isEditing ? (
              <label className="flex items-center gap-2 cursor-pointer bg-slate-50 px-3 py-1 rounded-full border border-slate-300 text-xs select-none">
                <input
                  type="checkbox"
                  checked={product.is_active}
                  onChange={(e) => onChange("is_active", e.target.checked)}
                  className="w-3.5 h-3.5 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-0 cursor-pointer"
                />
                <span
                  className={
                    product.is_active
                      ? "text-emerald-700 font-semibold"
                      : "text-rose-700 font-semibold"
                  }
                >
                  {product.is_active ? "Aktivan" : "Neaktivan"}
                </span>
              </label>
            ) : (
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  product.is_active
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {product.is_active ? "Aktivan" : "Neaktivan"}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-600">
            <span>
              Tip:{" "}
              <strong className="text-slate-900 font-semibold">
                {productTypeLabels[product.product_type] ||
                  product.product_type}
              </strong>
            </span>
            <span className="text-slate-300">•</span>
            <span>
              Valuta:{" "}
              <strong className="text-slate-900 font-semibold">
                {product.currency}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="flex items-center gap-2.5 shrink-0">
          {isEditing ? (
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={onToggleEdit}
                className="bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-2xs"
              >
                Otkaži
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={onSave}
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-xs"
              >
                Sačuvaj izmene
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={onToggleEdit}
                className="bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-2xs"
              >
                Izmeni proizvod
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
