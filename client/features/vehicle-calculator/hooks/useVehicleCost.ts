import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  VehicleCostRequest,
  VehicleCostResult,
} from "../types/vehicle-cost";

const DEBOUNCE_MS = 350;

/** Obračun sa servera; šalje se tek kada korisnik zastane sa unosom. */
export function useVehicleCost(request: VehicleCostRequest | null) {
  const body = request ? JSON.stringify(request) : null;
  const [settledBody, setSettledBody] = useState(body);

  useEffect(() => {
    const timer = setTimeout(() => setSettledBody(body), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [body]);

  const query = useQuery({
    queryKey: queryKeys.vehicleCost(settledBody ?? ""),
    enabled: settledBody !== null,
    queryFn: async () => {
      const { data } = await api.post<VehicleCostResult>(
        "/market/vehicle-cost",
        settledBody,
      );
      return data;
    },
    // Prethodni rezultat ostaje vidljiv dok stiže novi.
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });

  return {
    ...query,
    /** Unos koji je korisnik završio. */
    settledRequest: useMemo(
      () =>
        settledBody ? (JSON.parse(settledBody) as VehicleCostRequest) : null,
      [settledBody],
    ),
    isUpdating: body !== settledBody || query.isPlaceholderData,
  };
}
