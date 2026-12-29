import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  EligibleProduct,
  EligibleProductFilters,
  OfferTerms,
} from "../types/product";

const DEBOUNCE_MS = 250;

/** Ponude za vozilo; rata stiže sa servera kada korisnik zastane sa klizačem. */
export function useEligibleProducts(
  assetId: string | null,
  filters: EligibleProductFilters,
  terms: OfferTerms,
) {
  const params = new URLSearchParams({
    downPaymentPct: String(terms.downPaymentPct),
    tenureMonths: String(terms.tenureMonths),
  });
  if (filters.productType) params.set("productType", filters.productType);
  if (filters.providerId) params.set("providerId", filters.providerId);
  const search = params.toString();
  const [settledSearch, setSettledSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => setSettledSearch(search), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  return useQuery({
    queryKey: queryKeys.financialProducts.eligible(
      assetId ?? "",
      settledSearch,
    ),
    enabled: Boolean(assetId),
    queryFn: async () => {
      const { data } = await api.get<EligibleProduct[]>(
        `/financial-products/${assetId}/eligible-products?${settledSearch}`,
      );
      return data;
    },
    // Prethodne ponude ostaju na ekranu dok stižu nove.
    placeholderData: keepPreviousData,
  });
}
