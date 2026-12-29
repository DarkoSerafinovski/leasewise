"use client";

import { Select } from "@/components/ui/Select";
import { AdminProductFilters } from "../types/financialProductsTypes";

interface ProviderOption {
  id: string;
  name: string;
}

interface FinancialProductFilterBarProps {
  filters: AdminProductFilters;
  onFilterChange: (filters: AdminProductFilters) => void;
  providers: ProviderOption[];
}

export function FinancialProductFilterBar({
  filters,
  onFilterChange,
  providers,
}: FinancialProductFilterBarProps) {
  const handleChange = (
    key: keyof AdminProductFilters,
    eventOrValue:
      | string
      | { target: { value: string } }
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    let rawValue: string;
    if (typeof eventOrValue === "string") {
      rawValue = eventOrValue;
    } else if (eventOrValue && "target" in eventOrValue) {
      rawValue = eventOrValue.target.value;
    } else {
      rawValue = "";
    }

    let parsedValue: unknown = rawValue === "ALL" ? undefined : rawValue;

    if (key === "is_active") {
      if (rawValue === "true") parsedValue = true;
      else if (rawValue === "false") parsedValue = false;
      else parsedValue = undefined;
    }

    onFilterChange({
      ...filters,
      [key]: parsedValue,
    });
  };

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <Select
        label="Vrsta"
        value={filters.product_type || "ALL"}
        onChange={(val) => handleChange("product_type", val)}
        options={[
          { label: "Sve", value: "ALL" },
          { label: "Finansijski lizing", value: "FINANCIAL_LEASE" },
          { label: "Operativni lizing", value: "OPERATING_LEASE" },
          { label: "Keš kredit", value: "CASH_LOAN" },
        ]}
      />

      <Select
        label="Stanje"
        value={
          filters.is_active === undefined ? "ALL" : String(filters.is_active)
        }
        onChange={(val) => handleChange("is_active", val)}
        options={[
          { label: "Svi", value: "ALL" },
          { label: "Aktivni", value: "true" },
          { label: "Neaktivni", value: "false" },
        ]}
      />

      <Select
        label="Provajder"
        value={filters.provider_id || "ALL"}
        onChange={(val) => handleChange("provider_id", val)}
        options={[
          { label: "Svi", value: "ALL" },
          ...providers.map((p) => ({ label: p.name, value: p.id })),
        ]}
      />
    </div>
  );
}
