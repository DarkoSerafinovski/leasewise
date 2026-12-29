import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  AssetDetails,
  AssetsResponse,
  TcoResponse,
} from "../types/assets";
import { toCatalogQuery, type CatalogFilters } from "../catalog-filters";

const DEBOUNCE_MS = 250;

/** Vrednost koja se menja tek kada korisnik zastane sa unosom. */
export function useSettled<T extends string | number>(value: T): T {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value]);

  return settled;
}

export function useVehicleCatalog(filters: CatalogFilters, page: number) {
  const search = useSettled(toCatalogQuery(filters, page));

  return useQuery({
    queryKey: queryKeys.assets.list(search),
    queryFn: async () => {
      const { data } = await api.get<AssetsResponse>(`/assets?${search}`);
      return data;
    },
    // Prethodna vozila ostaju na ekranu dok stižu nova.
    placeholderData: keepPreviousData,
  });
}

export function useVehicle(id: string | null) {
  return useQuery({
    queryKey: queryKeys.assets.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<AssetDetails>(`/assets/${id}`);
      return data;
    },
  });
}

/** Ukupan trošak držanja vozila za izabrani broj godina. */
export function useVehicleTco(id: string, years: number) {
  const settledYears = useSettled(years);

  return useQuery({
    queryKey: queryKeys.assets.tco(id, settledYears),
    queryFn: async () => {
      const { data } = await api.get<TcoResponse>(
        `/maintenances/tco/${id}?years=${settledYears}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
