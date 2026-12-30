import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { FinancialPlan } from "../types/financial-plan";

/** Bez simulacije plan sadrži samo sadašnje stanje i praćena finansiranja. */
export function useFinancialPlan(
  simulationId: string | undefined,
  { enabled = true } = {},
) {
  return useQuery({
    enabled,
    queryKey: [...queryKeys.financialPlan, simulationId ?? null],
    queryFn: async () => {
      const { data } = await api.get<FinancialPlan>("/financial-plan", {
        params: { simulationId },
      });
      return data;
    },
    // Zavisi od profila, simulacija i praćenih finansiranja.
    staleTime: 0,
    placeholderData: keepPreviousData,
  });
}

export function useDownloadPlan() {
  return useMutation({
    mutationFn: async (simulationId: string | undefined) => {
      const { data } = await api.get<Blob>("/financial-plan/pdf", {
        params: { simulationId },
        responseType: "blob",
      });
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "moj-finansijski-plan.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
  });
}
