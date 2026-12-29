import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { api, clearStoredUser } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

interface MessageResponse {
  message: string;
}

const post = async (url: string, body?: object) =>
  (await api.post<MessageResponse>(url, body)).data.message;

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/**
 * Token iz linka u emailu. Stoji posle `#`, pa ne ide u zahteve ni logove.
 * `null` dok se strana ne učita, prazan tekst kada ga u adresi nema.
 */
export function useLinkToken(): string | null {
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => null,
  );
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => post("/auth/forgot-password", { email }),
  });
}

/** Nova lozinka odjavljuje sve uređaje, pa i ovaj. */
export function useResetPassword() {
  const { logout } = useAuth();
  return useMutation({
    mutationFn: (data: { token: string; password: string }) =>
      post("/auth/reset-password", data),
    onSuccess: logout,
  });
}

/** Kao i nova lozinka preko linka: posle promene se korisnik prijavljuje ponovo. */
export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      post("/auth/change-password", data),
    onSuccess: () => {
      // Bez `logout`: on bi stranu naloga odmah poslao na prijavu bez ove poruke.
      clearStoredUser();
      window.location.replace("/login?lozinka=promenjena");
    },
  });
}

/** Link važi jednom, pa se za isti token zahtev šalje samo jednom. */
export function useConfirmEmail(token: string | null) {
  const queryClient = useQueryClient();
  return useQuery({
    enabled: Boolean(token),
    queryKey: queryKeys.confirmEmail(token ?? ""),
    queryFn: async () => {
      const message = await post("/auth/confirm-email", { token });
      await queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      return message;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
}

export function useResendConfirmation() {
  return useMutation({ mutationFn: () => post("/auth/resend-confirmation") });
}
