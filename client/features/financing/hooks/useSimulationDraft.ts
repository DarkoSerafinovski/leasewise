import { useFinancialProduct } from "@/features/product-details/hooks/useFinancialProductDetails";
import { getContractRatePct } from "@/features/financial-products/contract-rate";
import { useSimulationDetails } from "@/features/simulation-result/hooks/useSimulationQueries";
import type { FinancingDraft } from "../types/financing";

const toCents = (value: number) => Math.round(value * 100) / 100;

/** Podaci za formu iz sačuvane simulacije, kao da je ugovor upravo potpisan. */
export function useSimulationDraft(simulationId: string | undefined): {
  draft: FinancingDraft | null;
  isPending: boolean;
} {
  const simulation = useSimulationDetails(simulationId);
  const productId = simulation.data?.financial_product_id;
  const product = useFinancialProduct(productId);
  if (!simulationId) return { draft: null, isPending: false };
  if (!simulation.data || !product.data) {
    return { draft: null, isPending: !simulation.error && !product.error };
  }

  const { asset, result, loanTermMonths } = simulation.data;
  const { conditions } = product.data;
  return {
    isPending: false,
    draft: {
      name: asset.name,
      productType:
        product.data.product_type === "FINANCIAL_LEASE"
          ? "FINANCIAL_LEASE"
          : "CASH_LOAN",
      remainingDebt: toCents(
        Number(result.assetPrice) - Number(result.totalDownPayment),
      ),
      monthsLeft: loanTermMonths,
      annualRatePct: conditions
        ? Math.round(getContractRatePct(conditions) * 1000) / 1000
        : undefined,
      indexRateId: conditions?.is_variable
        ? (conditions.index_rate_ref?.id ?? null)
        : null,
    },
  };
}
