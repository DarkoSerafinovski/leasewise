import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { getApiErrorStatus } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import type { InvestmentProfile } from "../types/investment-profile";
import type { RiskQuizAnswers } from "../risk-quiz";

/** Profil rizika ulogovanog korisnika; `null` dok ne popuni upitnik. */
export function useRiskProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.riskProfile,
    enabled: Boolean(user),
    queryFn: async () => {
      try {
        const { data } = await api.get<InvestmentProfile>(
          "/investment-profiles/my",
        );
        return data;
      } catch (error) {
        if (getApiErrorStatus(error) === 404) return null;
        throw error;
      }
    },
  });
}

export function useSaveRiskQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (answers: RiskQuizAnswers) =>
      (await api.post<InvestmentProfile>("/investment-profiles", answers)).data,
    onSuccess: (profile) =>
      queryClient.setQueryData(queryKeys.riskProfile, profile),
  });
}
