"use client";

import React, { useState } from "react";
import { ProductHeader } from "./ProductHeader";
import { ProductConditionsTab } from "./ProductConditionsTab";
import { ProductTaxRulesTab } from "./ProductTaxRulesTab";
import { ProductEligibilityTab } from "./ProductEligibilityTab";
import {
  EligibilityRule,
  FinancialProductDetails,
  IndexRateRef,
  UpdateFullProductDto,
} from "../types/product-details-types";

interface FinancialProductDetailsViewProps {
  initialProduct: FinancialProductDetails;
  indexRates: IndexRateRef[];
  isAdmin?: boolean;
  onUpdate?: (
    id: string,
    dto: UpdateFullProductDto,
  ) => Promise<FinancialProductDetails>;
  onDelete?: () => void;
}

export function FinancialProductDetailsView({
  initialProduct,
  indexRates,
  isAdmin = true,
  onUpdate,
}: FinancialProductDetailsViewProps) {
  const [product, setProduct] =
    useState<FinancialProductDetails>(initialProduct);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    "conditions" | "tax" | "eligibility"
  >("conditions");

  const handleFieldChange = (
    section: "conditions" | "tax_rules" | "root",
    field: string,
    value: string | number | boolean | IndexRateRef,
  ) => {
    setProduct((prev) => {
      if (section === "root") {
        return { ...prev, [field]: value };
      }
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value,
        },
      };
    });
  };

  const handleEligibilityChange = (
    index: number,
    field: keyof EligibilityRule,
    value: string | number | boolean,
  ) => {
    setProduct((prev) => {
      const updatedRules = [...prev.eligibility_rules];
      updatedRules[index] = {
        ...updatedRules[index],
        [field]: value,
      };
      return { ...prev, eligibility_rules: updatedRules };
    });
  };

  const handleSave = async () => {
    if (onUpdate) {
      const dto: UpdateFullProductDto = {
        product_type: product.product_type,
        max_dti_allowed:
          product.max_dti_allowed !== undefined
            ? Number(product.max_dti_allowed)
            : undefined,
        currency: product.currency,
        conditions: {
          nominal_interest_rate: Number(
            product.conditions.nominal_interest_rate,
          ),
          is_variable: product.conditions.is_variable,
          index_rate_id: product.conditions.index_rate_id ?? null,
          margin:
            product.conditions.margin !== undefined &&
            product.conditions.margin !== null
              ? Number(product.conditions.margin)
              : undefined,
          min_down_payment_pct: Number(product.conditions.min_down_payment_pct),
          max_tenure_months: Number(product.conditions.max_tenure_months),
          effective_interest_rate: Number(
            product.conditions.effective_interest_rate,
          ),
          processing_fee_pct:
            product.conditions.processing_fee_pct !== undefined &&
            product.conditions.processing_fee_pct !== null
              ? Number(product.conditions.processing_fee_pct)
              : undefined,
          residual_value_pct:
            product.conditions.residual_value_pct !== undefined &&
            product.conditions.residual_value_pct !== null
              ? Number(product.conditions.residual_value_pct)
              : undefined,
        },
        eligibility: product.eligibility_rules?.map((rule) => ({
          asset_type: rule.asset_type,
          min_asset_value:
            rule.min_asset_value !== undefined && rule.min_asset_value !== null
              ? Number(rule.min_asset_value)
              : undefined,
          max_asset_value:
            rule.max_asset_value !== undefined && rule.max_asset_value !== null
              ? Number(rule.max_asset_value)
              : undefined,
          max_asset_age:
            rule.max_asset_age !== undefined && rule.max_asset_age !== null
              ? Number(rule.max_asset_age)
              : undefined,
          is_allowed: rule.is_allowed,
        })),
        taxRules: {
          vat_deductible_pct: Number(product.tax_rules.vat_deductible_pct),
          expense_recognition_pct: Number(
            product.tax_rules.expense_recognition_pct,
          ),
          depreciation_acceleration_allowed:
            product.tax_rules.depreciation_acceleration_allowed,
          is_off_balance_sheet: product.tax_rules.is_off_balance_sheet,
        },
      };

      await onUpdate(product.id, dto);
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 text-slate-900">
      <ProductHeader
        product={product}
        isEditing={isEditing}
        isAdmin={isAdmin}
        onToggleEdit={() => setIsEditing(!isEditing)}
        onSave={handleSave}
        onChange={(field, value) => handleFieldChange("root", field, value)}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("conditions")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "conditions"
              ? "bg-cyan-50 text-cyan-700 border border-cyan-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent"
          }`}
        >
          Finansijski uslovi
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("tax")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "tax"
              ? "bg-cyan-50 text-cyan-700 border border-cyan-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent"
          }`}
        >
          Poreska pravila
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("eligibility")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "eligibility"
              ? "bg-cyan-50 text-cyan-700 border border-cyan-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent"
          }`}
        >
          Uslovi za imovinu
        </button>
      </div>

      <div className="transition-all">
        {activeTab === "conditions" && (
          <ProductConditionsTab
            conditions={product.conditions}
            isEditing={isAdmin && isEditing}
            maxDtiAllowed={product.max_dti_allowed}
            indexRates={indexRates}
            onChange={(section, field, value) =>
              handleFieldChange(section, field as string, value)
            }
          />
        )}

        {activeTab === "tax" && (
          <ProductTaxRulesTab
            taxRules={product.tax_rules}
            isEditing={isAdmin && isEditing}
            onChange={(section, field, value) =>
              handleFieldChange(section, field as string, value)
            }
          />
        )}

        {activeTab === "eligibility" && (
          <ProductEligibilityTab
            eligibilityRules={product.eligibility_rules}
            isEditing={isAdmin && isEditing}
            onChange={handleEligibilityChange}
          />
        )}
      </div>
    </div>
  );
}
