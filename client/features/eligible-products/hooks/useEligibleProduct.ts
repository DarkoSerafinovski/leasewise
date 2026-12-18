import { FinancialProductSummary } from "@/features/financial-products/types/financialProductsTypes";
import { useState, useCallback } from "react";
import { GetEligibleProductsFilterDto } from "../types/product";
import { api } from "@/lib/api";
import { AxiosError } from "axios";

export function useEligibleProducts(assetId: string) {
  const [products, setProducts] = useState<FinancialProductSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEligibleProducts = useCallback(
    async (filters: GetEligibleProductsFilterDto = {}) => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (filters.productType)
          params.append("productType", filters.productType);
        if (filters.currency) params.append("currency", filters.currency);
        if (filters.providerId) params.append("providerId", filters.providerId);
        if (filters.maxDownPaymentPct !== undefined) {
          params.append("maxDownPaymentPct", String(filters.maxDownPaymentPct));
        }
        if (filters.maxTenureMonths !== undefined) {
          params.append("maxTenureMonths", String(filters.maxTenureMonths));
        }

        const queryString = params.toString();
        const url = `/financial-products/${assetId}/eligible-products${queryString ? `?${queryString}` : ""}`;

        const response = await api.get<FinancialProductSummary[]>(url);
        setProducts(response.data);
      } catch (err: unknown) {
        const message =
          err instanceof AxiosError
            ? err.response?.data?.message || err.message
            : err instanceof Error
              ? err.message
              : "Greška prilikom učitavanja odgovarajućih finansijskih proizvoda.";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [assetId],
  );

  return {
    products,
    loading,
    error,
    fetchEligibleProducts,
  };
}
