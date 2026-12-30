import { FilterPanel } from "@/features/admin/components/admin-ui";
import { Select } from "@/components/ui/Select";
import type { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";
import { formatAssetClass } from "@/lib/format";
import type { CorrelationFilters as Filters } from "../types/Correlations";

const SORT_OPTIONS = [
  { value: "", label: "Poslednje ažurirane" },
  { value: "highest", label: "Najsličnije kretanje" },
  { value: "lowest", label: "Najrazličitije kretanje" },
];

interface CorrelationFiltersProps {
  filters: Filters;
  instruments: MarketInstrumentResponse[];
  onChange: (filters: Filters) => void;
}

export function CorrelationFilters({
  filters,
  instruments,
  onChange,
}: CorrelationFiltersProps) {
  // Isti instrument ne može da se izabere dva puta.
  const optionsWithout = (otherId: string) => [
    { value: "", label: "Bilo koji" },
    ...instruments
      .filter(({ id }) => id !== otherId)
      .map((instrument) => ({
        value: instrument.id,
        label: `${instrument.ticker} - ${instrument.name}`,
        group: formatAssetClass(instrument.asset_class),
      })),
  ];

  return (
    <FilterPanel>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Select
          id="first-instrument"
          label="Prvi instrument"
          value={filters.instrumentId}
          options={optionsWithout(filters.otherInstrumentId)}
          onChange={(event) =>
            onChange({ ...filters, instrumentId: event.target.value })
          }
        />
        <Select
          id="second-instrument"
          label="Drugi instrument"
          value={filters.otherInstrumentId}
          options={optionsWithout(filters.instrumentId)}
          onChange={(event) =>
            onChange({ ...filters, otherInstrumentId: event.target.value })
          }
        />
        <Select
          id="correlation-sort"
          label="Redosled"
          value={filters.sort}
          options={SORT_OPTIONS}
          // Za tačno jedan par nema šta da se ređa.
          disabled={!!filters.instrumentId && !!filters.otherInstrumentId}
          onChange={(event) =>
            onChange({ ...filters, sort: event.target.value })
          }
        />
      </div>
    </FilterPanel>
  );
}
