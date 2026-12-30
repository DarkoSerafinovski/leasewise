import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  FinancialProductDetails,
  ProductType,
  ProviderDetails,
} from "@/features/product-details/types/product-details-types";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export interface OfferPayload {
  max_dti_allowed: number;
  conditions: {
    nominal_interest_rate: number;
    is_variable: boolean;
    index_rate_id: string | null;
    effective_interest_rate: number;
    processing_fee_pct: number;
    min_down_payment_pct: number;
    max_tenure_months: number;
  };
  vehicle: {
    min_asset_value?: number;
    max_asset_value?: number;
    max_asset_age?: number;
  };
}

export type NewOfferPayload = OfferPayload & { product_type: ProductType };

export function useMyProvider() {
  return useQuery({
    queryKey: queryKeys.partner.provider,
    queryFn: async () =>
      (await api.get<ProviderDetails>("/partner/provider")).data,
  });
}

export function useMyOffers() {
  return useQuery({
    queryKey: queryKeys.partner.offers,
    queryFn: async () =>
      (await api.get<FinancialProductDetails[]>("/partner/offers")).data,
  });
}

export function useMyOffer(id: string) {
  return useQuery({
    queryKey: queryKeys.partner.offer(id),
    queryFn: async () =>
      (await api.get<FinancialProductDetails>(`/partner/offers/${id}`)).data,
  });
}

/** Izmenjena ponuda se vidi i u ponudama za vozila i u istoriji izmena. */
function useOfferMutation<T>(
  send: (input: T) => Promise<{ data: FinancialProductDetails }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: T) => (await send(input)).data,
    onSuccess: ({ id }) =>
      Promise.all(
        [
          queryKeys.partner.all,
          queryKeys.financialProducts.all,
          queryKeys.productChanges(id),
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
}

export const useCreateOffer = () =>
  useOfferMutation((dto: NewOfferPayload) => api.post("/partner/offers", dto));

export const useUpdateOffer = (id: string) =>
  useOfferMutation((dto: OfferPayload) =>
    api.patch(`/partner/offers/${id}`, dto),
  );

export const useSetOfferStatus = (id: string) =>
  useOfferMutation((is_active: boolean) =>
    api.patch(`/partner/offers/${id}/status`, { is_active }),
  );
