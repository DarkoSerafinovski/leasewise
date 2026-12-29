import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

interface ProductLimitsResponse {
  conditions: {
    /** Decimale iz baze stižu kao string. */
    min_down_payment_pct: number | string;
    max_tenure_months: number;
  } | null;
}

/** Najmanje učešće i najduži rok izabranog finansijskog proizvoda. */
export function useProductLimits(productId: string | null) {
  return useQuery({
    queryKey: queryKeys.financialProducts.detail(productId ?? ""),
    queryFn: async () => {
      const { data } = await api.get<ProductLimitsResponse>(
        `/financial-products/${productId}`,
      );
      return data;
    },
    enabled: Boolean(productId),
    select: ({ conditions }) =>
      conditions && {
        minDownPaymentPct: Number(conditions.min_down_payment_pct),
        maxTenureMonths: Number(conditions.max_tenure_months),
      },
  });
}
