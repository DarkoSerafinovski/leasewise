import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { AdminAnalytics, PartnerAnalytics, PeriodDays } from "../types";

function useAnalytics<T>(url: string, days: PeriodDays) {
  return useQuery({
    queryKey: queryKeys.analytics(url, days),
    queryFn: async () => (await api.get<T>(url, { params: { days } })).data,
    placeholderData: keepPreviousData,
  });
}

export const usePartnerAnalytics = (days: PeriodDays) =>
  useAnalytics<PartnerAnalytics>("/partner/analytics", days);

export const useAdminAnalytics = (days: PeriodDays) =>
  useAnalytics<AdminAnalytics>("/analytics", days);
