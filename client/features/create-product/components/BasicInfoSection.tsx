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
    { value: "FINANCIAL_LEASE", label: "Finansijski lizing" },
    { value: "OPERATING_LEASE", label: "Operativni lizing" },
    { value: "CASH_LOAN", label: "Keš kredit" },
  ];

  // Obračuni ne preračunavaju valute, pa su svi iznosi u evrima.
  const currencyOptions = [
    { value: "", label: "Izaberite valutu", disabled: true },
    { value: "EUR", label: "EUR" },
  ];

  return (
    <div className="space-y-5 bg-muted px-5 py-6 sm:px-9 sm:py-8">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Osnovne informacije
        </h2>
        <p className="mt-1 text-subtle">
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
