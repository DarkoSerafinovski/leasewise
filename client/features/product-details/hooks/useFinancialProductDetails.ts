import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  FinancialProductDetails,
  UpdateFullProductDto,
} from "../types/product-details-types";

export function useFinancialProduct(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: queryKeys.financialProducts.detail(id ?? ""),
    queryFn: async () => {
      const { data } = await api.get<FinancialProductDetails>(
        `/financial-products/${id}`,
      );
      return data;
    },
  });
}

export function useUpdateFinancialProduct(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: UpdateFullProductDto) =>
      (await api.patch(`/financial-products/${id}`, dto)).data,
    // Menjaju se i rate u ponudama za vozila.
    onSuccess: () =>
      Promise.all(
        [queryKeys.financialProducts.all, queryKeys.productChanges(id)].map(
          (queryKey) => queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
