import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { NotificationList } from "../types/financing";

const REFRESH_MS = 10 * 60_000;

export function useNotifications({ enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: queryKeys.notifications,
    queryFn: async () => {
      const { data } = await api.get<NotificationList>("/notifications");
      return data;
    },
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
  });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/notifications/read"),
    // Samo broj: oznaka „Novo“ ostaje dok je korisnik na strani.
    onSuccess: () =>
      queryClient.setQueryData<NotificationList>(
        queryKeys.notifications,
        (list) => list && { ...list, unread: 0 },
      ),
  });
}
