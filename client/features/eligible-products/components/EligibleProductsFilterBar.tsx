import React from "react";
import { Filter, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import {
  EligibleProductFilterValue,
  GetEligibleProductsFilterDto,
} from "../types/product";

interface EligibleProductsFilterBarProps {
  filters: GetEligibleProductsFilterDto;
  onFilterChange: (
    key: keyof GetEligibleProductsFilterDto,
    value: EligibleProductFilterValue,
  ) => void;
  onReset: () => void;
  providers?: { id: string; name: string }[];
}

export function EligibleProductsFilterBar({
  filters,
  onFilterChange,
  onReset,
  providers = [],
}: EligibleProductsFilterBarProps) {
  const productTypeOptions = [
    { label: "Svi tipovi", value: "" },
    { label: "Finansijski Lizing", value: "FINANCIAL_LEASE" },
    { label: "Operativni Lizing", value: "OPERATING_LEASE" },
    { label: "Keš Kredit", value: "CASH_LOAN" },
    { label: "Stambeni Kredit", value: "MORTGAGE" },
  ];

  const currencyOptions = [
    { value: "", label: "Izaberite valutu", disabled: true },
    { value: "EUR", label: "EUR" },
    { value: "RSD", label: "RSD" },
    { value: "USD", label: "USD" },
    { value: "CHF", label: "CHF" },
  ];

  const providerOptions = [
    { label: "Svi provajderi", value: "" },
    ...providers.map((p) => ({ label: p.name, value: p.id })),
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm text-slate-900">
      <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200">
        <div className="flex items-center gap-2 text-slate-900 text-sm font-bold">
          <Filter className="w-4 h-4 text-cyan-600" />
          <span>Filteri finansijskih ponuda</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-xs font-semibold text-slate-600  hover:bg-slate-100 h-auto py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
          Resetuj filtere
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <Select
          label="Vrsta proizvoda"
          options={productTypeOptions}
          value={filters.productType || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onFilterChange("productType", e.target.value || undefined)
          }
          className="text-xs"
        />

        <Select
          label="Valuta"
          options={currencyOptions}
          value={filters.currency || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onFilterChange("currency", e.target.value || undefined)
          }
          className="text-xs"
        />

        <Select
          label="Provajder"
          options={providerOptions}
          value={filters.providerId || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            onFilterChange("providerId", e.target.value || undefined)
          }
          className="text-xs"
        />

        <Input
          label="Maks. učešće (%)"
          type="number"
          placeholder="Npr. 20"
          value={filters.maxDownPaymentPct ?? ""}
          onChange={(e) =>
            onFilterChange(
              "maxDownPaymentPct",
              e.target.value ? Number(e.target.value) : undefined,
            )
          }
          className="py-2! text-xs!"
        />

        <Input
          label="Maks. rok otplate (meseci)"
          type="number"
          placeholder="Npr. 60"
          value={filters.maxTenureMonths ?? ""}
          onChange={(e) =>
            onFilterChange(
              "maxTenureMonths",
              e.target.value ? Number(e.target.value) : undefined,
            )
          }
          className="py-2! text-xs!"
        />
      </div>
    </div>
  );
}
