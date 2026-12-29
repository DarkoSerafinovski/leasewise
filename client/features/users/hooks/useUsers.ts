import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  UserDetail,
  UsersFilterParams,
  UsersResponse,
} from "../types/Users";

/** Korisnici po filterima; prethodna strana ostaje dok nova ne stigne. */
export function useUserList(filters: UsersFilterParams) {
  return useQuery({
    queryKey: queryKeys.admin.users.list(JSON.stringify(filters)),
    queryFn: async () =>
      (await api.get<UsersResponse>("/users", { params: filters })).data,
    placeholderData: keepPreviousData,
  });
}

export function useUserDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.admin.users.detail(id),
    queryFn: async () => (await api.get<UserDetail>(`/users/id/${id}`)).data,
  });
}

/** Uključuje ili isključuje nalog. Isključen nalog ne može da se prijavi. */
export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/users/${id}/toggle-status`);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all }),
  });
}
