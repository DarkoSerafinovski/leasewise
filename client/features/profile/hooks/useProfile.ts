import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import {
  UpdateBusinessDto,
  UpdateIndividualDto,
  UserProfileResponse,
} from "../types/profile";

/** Profil ulogovanog korisnika (`GET /users/me`), keširan i deljen između stranica. */
export function useProfile({ enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: queryKeys.profile,
    queryFn: async () => {
      const { data } = await api.get<UserProfileResponse>("/users/me");
      return data;
    },
  });
}

type ProfileUpdate =
  | { kind: "individual"; data: UpdateIndividualDto }
  | { kind: "business"; data: UpdateBusinessDto };

/** Izmena finansijskog profila; osvežava i ponude, jer DTI zavisi od prihoda. */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (update: ProfileUpdate) => {
      const url =
        update.kind === "business"
          ? "/users/update/business"
          : "/users/update/individual";
      const { data } = await api.patch<unknown>(url, update.data);
      return data;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.financialProducts.all,
        }),
      ]),
  });
}
