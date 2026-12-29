import { Select } from "@/components/ui/Select";
import type { EligibleProductFilters } from "../types/product";

const PRODUCT_TYPE_OPTIONS = [
  { label: "Sve vrste", value: "" },
  { label: "Finansijski lizing", value: "FINANCIAL_LEASE" },
  { label: "Operativni lizing", value: "OPERATING_LEASE" },
  { label: "Keš kredit", value: "CASH_LOAN" },
];

interface EligibleProductsFilterBarProps {
  filters: EligibleProductFilters;
  onChange: (filters: EligibleProductFilters) => void;
  providers: { id: string; name: string }[];
}

export function EligibleProductsFilterBar({
  filters,
  onChange,
  providers,
}: EligibleProductsFilterBarProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        label="Vrsta finansiranja"
        options={PRODUCT_TYPE_OPTIONS}
        value={filters.productType ?? ""}
        onChange={(event) =>
          onChange({ ...filters, productType: event.target.value || undefined })
        }
      />
      <Select
        label="Banka ili lizing kuća"
        options={[
          { label: "Sve kuće", value: "" },
          ...providers.map(({ id, name }) => ({ label: name, value: id })),
        ]}
        value={filters.providerId ?? ""}
        onChange={(event) =>
          onChange({ ...filters, providerId: event.target.value || undefined })
        }
      />
    </div>
  );
}
