import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  FinancingComparison,
  Recommendations,
} from "../types/SimulationInsights";
import type {
  CreateSimulationDto,
  SimulationItemResponse,
  SimulationsListResponse,
} from "../types/Simulation";

/** Sačuvane simulacije vozila (nekretnine su sakrivene), najnovije prve (stranica po stranica). */
export function useUserSimulations(page = 1, limit = 10) {
  return useQuery({
    queryKey: [...queryKeys.simulations.list, page, limit],
    queryFn: async () => {
      const { data } = await api.get<SimulationsListResponse>("/simulations", {
        params: { page, limit, assetType: "vehicle" },
      });
      return data;
    },
    // Prethodna stranica ostaje vidljiva dok se učitava sledeća.
    placeholderData: keepPreviousData,
  });
}

/** Keš, kredit i lizing pod uslovima svežeg rezultata (`POST /simulations/compare`). */
export function useWaysComparison(parameters: CreateSimulationDto | null) {
  return useQuery({
    queryKey: queryKeys.simulations.comparison(JSON.stringify(parameters)),
    enabled: Boolean(parameters),
    queryFn: async () => {
      const { data } = await api.post<{
        comparison: FinancingComparison | null;
      }>("/simulations/compare", parameters);
      return data.comparison;
    },
  });
}

/** Potreban prinos, drugo učešće i rok (`POST /simulations/recommendations`). */
export function useRecommendations(parameters: CreateSimulationDto | null) {
  return useQuery({
    queryKey: queryKeys.simulations.recommendations(JSON.stringify(parameters)),
    enabled: Boolean(parameters),
    queryFn: async () => {
      const { data } = await api.post<{
        recommendations: Recommendations | null;
      }>("/simulations/recommendations", parameters);
      return data.recommendations;
    },
  });
}

/** Detalji jedne simulacije (`GET /simulations/:id`). */
export function useSimulationDetails(id: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.simulations.all, "detail", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<
        SimulationItemResponse | { data: SimulationItemResponse }
      >(`/simulations/${id}`);
      return "data" in data ? data.data : data;
    },
  });
}
