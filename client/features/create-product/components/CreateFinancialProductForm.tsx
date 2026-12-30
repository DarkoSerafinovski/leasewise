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

import { Button } from "@/components/ui/Button";
import { BasicInfoSection } from "./BasicInfoSection";
import { ConditionsSection } from "./ConditionsSection";
import { EligibilityRuleInput, EligibilitySection } from "./EligibilitySection";
import { TaxSection } from "./TaxSection";
import { useCreateFinancialProduct } from "../hooks/useCreateFinancialProduct";
import { AdminPage } from "@/features/admin/components/admin-ui";
import { ProductSummary } from "@/features/financial-products/components/FinancialProductCard";
import { getContractRatePct } from "@/features/financial-products/contract-rate";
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
    } catch {
      // Poruku upisuje hook, a prikazuje se iznad dugmadi.
    }
  };

  const { conditions } = formData;

  return (
    <AdminPage title="Nov finansijski proizvod">
      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="min-w-0 space-y-5">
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

          {submitError && (
            <p role="alert" className="font-semibold text-danger">
              {submitError}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" isLoading={isSubmitting}>
              Sačuvajte
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Odustanite
            </Button>
          </div>
        </div>
        <aside className="flex flex-col bg-muted p-6 xl:sticky xl:top-6">
          <p className="mb-5 font-semibold">Ovako izgleda na spisku</p>
          <ProductSummary
            providerName={
              providers.find(({ id }) => id === formData.providerId)?.name ??
              "Izaberite provajdera"
            }
            productType={formData.product_type}
            isActive
            ratePct={getContractRatePct({
              ...conditions,
              index_rate_ref: indexRates.find(
                ({ id }) => id === conditions.index_rate_id,
              ),
            })}
            isVariable={conditions.is_variable}
            effectiveRatePct={conditions.effective_interest_rate}
            minDownPaymentPct={conditions.min_down_payment_pct}
            maxMonths={conditions.max_tenure_months}
          />
        </aside>
      </form>
    </AdminPage>
  );
}
