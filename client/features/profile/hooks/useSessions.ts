import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export interface Session {
  id: string;
  /** Npr. `Chrome, Windows`; `null` kada nije prepoznat. */
  device: string | null;
  startedAt: string;
  lastUsedAt: string;
  isCurrent: boolean;
}

/** Uređaji na kojima je korisnik prijavljen. */
export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: async () => {
      const { data } = await api.get<Session[]>("/auth/sessions");
      return data;
    },
  });
}

export function useEndSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/auth/sessions/${id}`),
    // I posle greške: uređaj je možda u međuvremenu odjavljen.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions }),
  });
}
