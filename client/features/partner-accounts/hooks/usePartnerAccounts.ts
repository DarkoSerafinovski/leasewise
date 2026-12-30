import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export interface PartnerAccount {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  provider: { id: string; name: string } | null;
  /** Popunjeno samo kod zaposlenih u salonu. */
  salonName: string | null;
  /** Postavio je lozinku ili se prijavljuje preko Google-a. */
  isReady: boolean;
}

export function usePartnerAccounts() {
  return useQuery({
    // Pod `users`, da ih osveži i uključivanje i isključivanje naloga.
    queryKey: queryKeys.admin.users.partners,
    queryFn: async () => (await api.get<PartnerAccount[]>("/partners")).data,
  });
}

export function useCreatePartner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: {
      email: string;
      provider_id?: string;
      salon_name?: string;
    }) =>
      (await api.post<{ id: string; inviteSent: boolean }>("/partners", dto))
        .data,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all }),
  });
}

export function useResendInvite() {
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.post<{ message: string }>(`/partners/${id}/invite`)).data
        .message,
  });
}
