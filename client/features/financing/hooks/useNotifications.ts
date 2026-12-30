import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { getScope, type NotificationScope } from "../notification-pages";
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

/** Otvaranje strane označava njena obaveštenja kao pročitana. */
export function useReadNotifications(scope: NotificationScope) {
  const queryClient = useQueryClient();
  const { data } = useNotifications();
  const { mutate } = useMutation({
    mutationFn: async () =>
      (await api.post<{ unread: number }>("/notifications/read", { scope }))
        .data,
    // Samo broj: oznaka „Novo“ ostaje dok je korisnik na strani.
    onSuccess: ({ unread }) =>
      queryClient.setQueryData<NotificationList>(
        queryKeys.notifications,
        (list) => list && { ...list, unread },
      ),
  });
  const newestId = data?.items.find(
    (item) => !item.isRead && getScope(item) === scope,
  )?.id;

  useEffect(() => {
    if (newestId) mutate();
  }, [newestId, mutate]);
}
