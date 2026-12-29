import { useQuery } from "@tanstack/react-query";
import { usePendingDocuments } from "@/features/documents/hooks/useDocuments";
import { useUserList } from "@/features/users/hooks/useUsers";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useAdminOverview() {
  const users = useUserList({ page: 1, per_page: 1 });
  const pending = usePendingDocuments();
  const profiles = useQuery({
    queryKey: queryKeys.admin.profileCount,
    queryFn: async () =>
      (await api.get<{ count: number }>("/investment-profiles/count")).data
        .count,
  });
  return { users, pending, profiles };
}
