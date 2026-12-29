import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSettled } from "@/features/assets-catalog/hooks/useVehicles";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { AffordableVehicle, Budget } from "../types/affordable-vehicle";

/** Vozila iz kataloga prema budžetu; šalje se kada korisnik zastane sa unosom. */
export function useAffordableVehicles(budget: Budget) {
  const body = JSON.stringify(budget);
  const settledBody = useSettled(body);

  const query = useQuery({
    queryKey: queryKeys.assets.affordable(settledBody),
    queryFn: async () => {
      const { data } = await api.post<AffordableVehicle[]>(
        "/market/affordable-vehicles",
        settledBody,
      );
      return data;
    },
    // Prethodni rezultat ostaje vidljiv dok stiže novi.
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    isUpdating: body !== settledBody || query.isPlaceholderData,
  };
}
