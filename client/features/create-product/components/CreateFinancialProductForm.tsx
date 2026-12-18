"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  AssetType,
  CreateFullProductDto,
  ProductConditions,
  ProductType,
  TaxRules,
} from "../../product-details/types/product-details-types";

import { BasicInfoSection } from "./BasicInfoSection";
import { ConditionsSection } from "./ConditionsSection";
import { EligibilityRuleInput, EligibilitySection } from "./EligibilitySection";
import { TaxSection } from "./TaxSection";
import { useCreateFinancialProduct } from "../hooks/useCreateFinancialProduct";
import { useIndexRates } from "@/features/index-rates/hooks/useIndexRates";
import { useProviders } from "@/features/providers/hooks/useProviders";

export function CreateFinancialProductForm() {
  const router = useRouter();

  const {
    createProduct,
    loading: isSubmitting,
    error: submitError,
  } = useCreateFinancialProduct();

  const { rates: indexRates, fetchRates } = useIndexRates();
  const { providers, fetchProviders } = useProviders();

  const [formData, setFormData] = useState<CreateFullProductDto>({
    providerId: "",
    product_type: ProductType.FINANCIAL_LEASE,
    max_dti_allowed: 0.2,
    currency: "EUR",
    conditions: {
      nominal_interest_rate: 5.5,
      is_variable: false,
      index_rate_id: null,
      margin: undefined,
      min_down_payment_pct: 10,
      max_tenure_months: 60,
      effective_interest_rate: 6.2,
      processing_fee_pct: 1.0,
      residual_value_pct: 10,
    },
    eligibility: [
      {
        asset_type: AssetType.VEHICLE,
        min_asset_value: undefined,
        max_asset_value: undefined,
        max_asset_age: undefined,
        is_allowed: true,
      },
    ],
    taxRules: {
      vat_deductible_pct: 100,
      expense_recognition_pct: 100,
      depreciation_acceleration_allowed: false,
      is_off_balance_sheet: false,
    },
  });

  useEffect(() => {
    fetchRates();
    fetchProviders();
  }, [fetchRates, fetchProviders]);

  const handleBasicChange = <K extends keyof CreateFullProductDto>(
    field: K,
    value: CreateFullProductDto[K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleConditionsChange = <
    K extends keyof CreateFullProductDto["conditions"],
  >(
    field: K,
    value: CreateFullProductDto["conditions"][K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        [field]: value,
      },
    }));
  };

  const handleEligibilityChange = (newEligibility: EligibilityRuleInput[]) => {
    setFormData((prev) => ({
      ...prev,
      eligibility: newEligibility.map((item) => ({
        ...item,
        asset_type: item.asset_type as AssetType,
      })),
    }));
  };

  const handleTaxRulesChange = <
    K extends keyof CreateFullProductDto["taxRules"],
  >(
    field: K,
    value: CreateFullProductDto["taxRules"][K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      taxRules: {
        ...prev.taxRules,
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct(formData);
      router.push("/admin/financial-products");
    } catch (err) {
      console.error("Greška pri kreiranju proizvoda:", err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 max-w-5xl mx-auto pb-16 text-slate-900"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Kreiranje finansijskog proizvoda
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Unesite osnovne podatke, uslove, pravila eligibilnosti i poreska
            pravila.
          </p>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-700 transition-colors shadow-xs disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          {isSubmitting ? "Kreiranje..." : "Sačuvaj proizvod"}
        </button>
      </div>

      {submitError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium shadow-2xs">
          {submitError}
        </div>
      )}

      <BasicInfoSection
        formData={formData}
        providers={providers}
        onChange={handleBasicChange}
        isEditing={!isSubmitting}
      />

      <ConditionsSection
        conditions={formData.conditions as unknown as ProductConditions}
        indexRates={indexRates}
        onChange={handleConditionsChange}
        isEditing={!isSubmitting}
      />

      <EligibilitySection
        eligibility={formData.eligibility}
        onChange={handleEligibilityChange}
        isEditing={!isSubmitting}
      />

      <TaxSection
        taxRules={formData.taxRules as unknown as TaxRules}
        onChange={handleTaxRulesChange}
        isEditing={!isSubmitting}
      />

      <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors cursor-pointer"
        >
          Otkaži
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-700 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? "Kreiranje..." : "Sačuvaj proizvod"}
        </button>
      </div>
    </form>
  );
}
