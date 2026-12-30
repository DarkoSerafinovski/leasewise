import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatFuelType } from "@/lib/format";
import { SORT_OPTIONS, type CatalogFilters } from "../catalog-filters";
import { FuelType } from "../types/assets";
import { BodyTypePicker } from "./BodyTypePicker";
import scene from "./vehicle-scene.module.css";
import styles from "./catalog-filter-bar.module.css";

const FUEL_TYPES = Object.values(FuelType);

const NUMBER_FIELDS = [
  { name: "minPrice", label: "Cena od (€)", placeholder: "3000", step: 1000 },
  { name: "maxPrice", label: "Cena do (€)", placeholder: "550000", step: 1000 },
  { name: "minYear", label: "Godište od", placeholder: "2008", step: 1 },
  { name: "maxYear", label: "Godište do", placeholder: "2026", step: 1 },
] as const;

interface CatalogFilterBarProps {
  filters: CatalogFilters;
  onChange: (filters: CatalogFilters) => void;
}

/** Svi filteri su stalno vidljivi; boje goriva su iste kao na karticama. */
export function CatalogFilterBar({ filters, onChange }: CatalogFilterBarProps) {
  const toggleFuel = (fuel: FuelType) =>
    onChange({
      ...filters,
      fuelTypes: filters.fuelTypes.includes(fuel)
        ? filters.fuelTypes.filter((item) => item !== fuel)
        : [...filters.fuelTypes, fuel],
    });

  return (
    <search className={styles.bar}>
      <BodyTypePicker
        legend="Karoserija"
        multiple
        selected={filters.bodyTypes}
        onChange={(bodyTypes) => onChange({ ...filters, bodyTypes })}
      />

      <fieldset className="min-w-0">
        <legend className="mb-2 font-semibold">Gorivo</legend>
        <div className={styles.fuels}>
          {FUEL_TYPES.map((fuel) => (
            <label key={fuel} className={styles.fuel}>
              <input
                type="checkbox"
                className="sr-only"
                checked={filters.fuelTypes.includes(fuel)}
                onChange={() => toggleFuel(fuel)}
              />
              <span
                aria-hidden="true"
                className={`${scene.scene} ${styles.swatch}`}
                data-fuel={fuel}
              />
              {formatFuelType(fuel)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.fields}>
        <div className={styles.wide}>
          <Input
            id="catalog-search"
            type="search"
            label="Marka ili model"
            placeholder="Na primer BMW X5"
            value={filters.search}
            onChange={(event) =>
              onChange({ ...filters, search: event.target.value })
            }
          />
        </div>
        {NUMBER_FIELDS.map(({ name, ...field }) => (
          <Input
            key={name}
            id={`catalog-${name}`}
            type="number"
            min={0}
            value={filters[name]}
            onChange={(event) =>
              onChange({ ...filters, [name]: event.target.value })
            }
            {...field}
          />
        ))}
        <div className={styles.wide}>
          <Select
            id="catalog-sort"
            label="Redosled"
            options={SORT_OPTIONS}
            value={filters.sort}
            onChange={(event) =>
              onChange({ ...filters, sort: event.target.value })
            }
          />
        </div>
      </div>
    </search>
  );
}
