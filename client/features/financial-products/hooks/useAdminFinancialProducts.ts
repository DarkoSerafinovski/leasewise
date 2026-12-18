import { useState, useCallback } from "react";
import {
  AdminProductFilters,
  ApiErrorResponse,
  FinancialProductSummary,
} from "../types/financialProductsTypes";
import { api } from "@/lib/api";

export function useAdminFinancialProducts() {
  const [products, setProducts] = useState<FinancialProductSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async (filters?: AdminProductFilters) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters?.product_type)
        params.append("product_type", filters.product_type);
      if (filters?.is_active !== undefined)
        params.append("is_active", String(filters.is_active));
      if (filters?.asset_type) params.append("asset_type", filters.asset_type);
      if (filters?.provider_id)
        params.append("provider_id", filters.provider_id);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const response = await api.get<FinancialProductSummary[]>(
        `/financial-products/admin/filtered${queryString}`,
      );

      setProducts(response.data);
    } catch (err: unknown) {
      const errorResponse = err as ApiErrorResponse;
      const errorMessage =
        errorResponse?.response?.data?.message ||
        (err instanceof Error
          ? err.message
          : "Greška pri učitavanju finansijskih proizvoda.");
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    products,
    loading,
    error,
    fetchProducts,
  };
}
