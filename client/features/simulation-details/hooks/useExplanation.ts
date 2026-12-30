import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export interface SimulationExplanation {
  summary: string;
  sections: { title: string; paragraphs: string[] }[];
  /** `template`: gotov tekst sa servera, bez AI-ja. */
  source: "ai" | "template";
  /** AI objašnjenja ovog korisnika u tekućem mesecu. */
  quota: { limit: number; remaining: number; renewsOn: string };
}

/** Postojeće objašnjenje; ne troši dnevni limit AI servisa. */
export function useExplanation(simulationId: string) {
  return useQuery({
    queryKey: queryKeys.simulations.explanation(simulationId),
    queryFn: async () => {
      const { data } = await api.get<SimulationExplanation>(
        `/simulations/${simulationId}/explanation`,
      );
      return data;
    },
  });
}

/** Traži da AI napiše objašnjenje; kada ne može, stiže gotov tekst. */
export function useWriteExplanation(simulationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<SimulationExplanation>(
        `/simulations/${simulationId}/explanation`,
      );
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(
        queryKeys.simulations.explanation(simulationId),
        data,
      );
      // Na ostalim simulacijama se promenio preostali broj.
      return queryClient.invalidateQueries({
        queryKey: queryKeys.simulations.explanations,
        refetchType: "none",
      });
    },
  });
}
