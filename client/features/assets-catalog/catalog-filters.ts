import type { CarBody } from "@/components/public/Car";
import { AssetType, type FuelType } from "./types/assets";

const PER_PAGE = 9;

export const SORT_OPTIONS = [
  { value: "base_price:DESC", label: "Najskuplje prvo" },
  { value: "base_price:ASC", label: "Najjeftinije prvo" },
  { value: "production_year:DESC", label: "Najnovije prvo" },
  { value: "make:ASC", label: "Marka, od A do Š" },
];

export interface CatalogFilters {
  bodyTypes: CarBody[];
  fuelTypes: FuelType[];
  search: string;
  /** Tekst iz polja; prazno znači bez granice. */
  minPrice: string;
  maxPrice: string;
  minYear: string;
  maxYear: string;
  sort: string;
}

export const EMPTY_FILTERS: CatalogFilters = {
  bodyTypes: [],
  fuelTypes: [],
  search: "",
  minPrice: "",
  maxPrice: "",
  minYear: "",
  maxYear: "",
  sort: SORT_OPTIONS[0].value,
};

/** Redosled nije filter, pa sam ne nudi poništavanje. */
export function hasActiveFilters(filters: CatalogFilters) {
  return Object.entries(filters).some(
    ([name, value]) => name !== "sort" && value.length > 0,
  );
}

export function toCatalogQuery(filters: CatalogFilters, page: number): string {
  const { bodyTypes, fuelTypes, sort, ...fields } = filters;
  const [sortBy, sortOrder] = sort.split(":");
  // Katalog prikazuje samo vozila; nekretnine ostaju u bazi.
  const query = new URLSearchParams({
    type: AssetType.VEHICLE,
    page: String(page),
    per_page: String(PER_PAGE),
    sortBy,
    sortOrder,
  });
  bodyTypes.forEach((body) => query.append("bodyTypes", body));
  fuelTypes.forEach((fuel) => query.append("fuelTypes", fuel));
  Object.entries(fields).forEach(([name, value]) => {
    const text = value.trim();
    // Godina važi tek kada je upisana cela, da „20“ ne isprazni listu.
    const isPartialYear = name.endsWith("Year") && !/^\d{4}$/.test(text);
    if (text && !isPartialYear) query.set(name, text);
  });
  return query.toString();
}
