import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { IndexRate } from "@/features/index-rates/hooks/useIndexRates";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { Financing, FinancingDto } from "../types/financing";

export function useFinancings() {
  return useQuery({
    queryKey: queryKeys.financings,
    queryFn: async () => {
      const { data } = await api.get<Financing[]>("/financings");
      return data;
    },
  });
}

/** EURIBOR stope za koje može da bude vezana promenljiva kamata. */
export function useEuriborRates() {
  return useQuery({
    queryKey: queryKeys.euribor,
    queryFn: async () => {
      const { data } = await api.get<IndexRate[]>("/index-rates");
      return data
        .filter(({ name }) => /euribor/i.test(name))
        .sort((a, b) => parseInt(a.name) - parseInt(b.name));
    },
  });
}

export function useSaveFinancing() {
  const queryClient = useQueryClient();
  return useMutation({
    /** Bez `id` se dodaje novo finansiranje. */
    mutationFn: ({ id, dto }: { id?: string; dto: FinancingDto }) =>
      id ? api.put(`/financings/${id}`, dto) : api.post("/financings", dto),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.financings }),
  });
}

export function useDeleteFinancing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/financings/${id}`),
    // Sa finansiranjem se brišu i njegova obaveštenja.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.financings }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      ]),
  });
}
