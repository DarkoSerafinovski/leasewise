import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  CorrelationFilters,
  CorrelationsResponse,
  CreateCorrelationDto,
} from "../types/Correlations";

export function useCorrelations(filters: CorrelationFilters, page: number) {
  const query = new URLSearchParams({ page: String(page) });
  Object.entries(filters).forEach(([name, value]) => {
    if (value) query.set(name, value);
  });
  const search = query.toString();

  return useQuery({
    queryKey: queryKeys.correlations.list(search),
    queryFn: async () => {
      const { data } = await api.get<CorrelationsResponse>(
        `/investments/correlations?${search}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

function useCorrelationMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.correlations.all }),
  });
}

/** Bez `id` se pravi nova korelacija, a sa njim se menja samo koeficijent. */
export const useSaveCorrelation = () =>
  useCorrelationMutation(
    ({ id, dto }: { id?: string; dto: CreateCorrelationDto }) =>
      id
        ? api.patch(`/investments/correlations/${id}`, {
            correlation_coefficient: dto.correlation_coefficient,
          })
        : api.post("/investments/correlations", dto),
  );

export const useDeleteCorrelation = () =>
  useCorrelationMutation((id: string) =>
    api.delete(`/investments/correlations/${id}`),
  );
