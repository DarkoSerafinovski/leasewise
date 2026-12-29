import { QueryClient } from "@tanstack/react-query";
import { getApiErrorStatus } from "./api-error";

const MAX_RETRIES = 2;

/**
 * Zajednička podešavanja TanStack Query-ja (Korak 3B):
 * - podaci su "sveži" 30 s, pa navigacija između stranica ne šalje iste zahteve;
 * - retry samo za mrežne i 5xx greške (4xx kao 401/403/404/409 se ne ponavlja);
 * - mutacije se ne ponavljaju automatski.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          const status = getApiErrorStatus(error);
          if (status !== undefined && status < 500) return false;
          return failureCount < MAX_RETRIES;
        },
      },
      mutations: { retry: false },
    },
  });
}
