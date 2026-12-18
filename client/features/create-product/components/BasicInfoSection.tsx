"use client";

import React from "react";
import {
  CreateFullProductDto,
  ProductType,
  ProviderDetails,
} from "../../product-details/types/product-details-types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface BasicInfoSectionProps {
  formData: CreateFullProductDto;
  providers: ProviderDetails[];
  onChange: <K extends keyof CreateFullProductDto>(
    field: K,
    value: CreateFullProductDto[K],
  ) => void;
  isEditing?: boolean;
}

export function BasicInfoSection({
  formData,
  providers,
  onChange,
  isEditing = true,
}: BasicInfoSectionProps) {
  const providerOptions = [
    { value: "", label: "Izaberite provajdera", disabled: true },
    ...providers.map((p) => ({
      value: p.id,
      label: p.name,
    })),
  ];

  const productTypeOptions = [
    { value: "", label: "Izaberite tip", disabled: true },
    { value: "FINANCIAL_LEASE", label: "Financial Lease" },
    { value: "OPERATING_LEASE", label: "Operating Lease" },
    { value: "CASH_LOAN", label: "Cash Loan" },
    { value: "MORTGAGE", label: "Mortgage" },
  ];

  const currencyOptions = [
    { value: "", label: "Izaberite valutu", disabled: true },
    { value: "EUR", label: "EUR" },
    { value: "RSD", label: "RSD" },
    { value: "USD", label: "USD" },
    { value: "CHF", label: "CHF" },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm text-slate-900">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Osnovne informacije
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Definišite osnovne parametre, provajdera i tip finansijskog proizvoda.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Provajder"
          disabled={!isEditing}
          value={formData.providerId}
          onChange={(e) => onChange("providerId", e.target.value)}
          options={providerOptions}
        />

        <Select
          label="Tip proizvoda"
          disabled={!isEditing}
          value={formData.product_type}
          onChange={(e) =>
            onChange("product_type", e.target.value as ProductType)
          }
          options={productTypeOptions}
        />

        <Select
          label="Valuta"
          disabled={!isEditing}
          value={formData.currency}
          onChange={(e) => onChange("currency", e.target.value)}
          options={currencyOptions}
        />

        <div className="space-y-1.5">
          <Input
            label="Maksimalni DTI (0 - 1)"
            type="number"
            step="0.01"
            min="0"
            max="1"
            disabled={!isEditing}
            value={formData.max_dti_allowed}
            onChange={(e) =>
              onChange("max_dti_allowed", Number(e.target.value))
            }
            placeholder="0.45"
          />
        </div>
      </div>
    </div>
  );
}
