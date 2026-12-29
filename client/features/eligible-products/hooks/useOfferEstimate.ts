import type { OfferTerms } from "../types/product";
import { useEligibleProducts } from "./useEligibleProduct";

/** Rata jedne ponude za vozilo; `null` bez unetog prihoda ili van uslova. */
export function useOfferEstimate(
  assetId: string | null,
  productId: string | null,
  terms: OfferTerms,
) {
  const { data, isPending, isPlaceholderData } = useEligibleProducts(
    assetId,
    {},
    terms,
  );
  return {
    offer: data?.find(({ id }) => id === productId),
    isPending: Boolean(assetId) && isPending,
    isUpdating: isPlaceholderData,
  };
}
