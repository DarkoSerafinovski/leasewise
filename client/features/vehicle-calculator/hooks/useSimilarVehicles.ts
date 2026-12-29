import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { SimilarVehicle } from "../types/similar-vehicle";
import type { VehicleCostRequest } from "../types/vehicle-cost";

/** Vozila iz kataloga sličnih osobina kao uneto; `null` dok unos nije ispravan. */
export function useSimilarVehicles(request: VehicleCostRequest | null) {
  const query = request
    ? new URLSearchParams({
        price: String(request.price),
        vehicleAgeYears: String(request.vehicleAgeYears),
        fuelType: request.fuelType,
      }).toString()
    : "";

  return useQuery({
    queryKey: queryKeys.assets.similar(query),
    enabled: query !== "",
    queryFn: async () => {
      const { data } = await api.get<SimilarVehicle[]>(
        `/market/similar-vehicles?${query}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
