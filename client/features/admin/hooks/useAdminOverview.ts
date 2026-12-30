import { useQuery } from "@tanstack/react-query";
import { useAdminAnalytics } from "@/features/analytics/hooks/useAnalytics";
import { useVehicleCatalog } from "@/features/assets-catalog/hooks/useVehicles";
import { EMPTY_FILTERS } from "@/features/assets-catalog/catalog-filters";
import { usePendingDocuments } from "@/features/documents/hooks/useDocuments";
import type { IndexRate } from "@/features/index-rates/hooks/useIndexRates";
import { usePartnerAccounts } from "@/features/partner-accounts/hooks/usePartnerAccounts";
import { useUserList } from "@/features/users/hooks/useUsers";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { loadList } from "./useAdminResource";

export function useAdminOverview() {
  const analytics = useAdminAnalytics("30");
  const users = useUserList({ page: 1, per_page: 1 });
  const vehicles = useVehicleCatalog(EMPTY_FILTERS, 1);
  const pending = usePendingDocuments();
  const partners = usePartnerAccounts();
  // Isti ključ kao na strani stopa, pa se posle izmene osvežava i ovde.
  const rates = useQuery({
    queryKey: queryKeys.admin.resource("index-rates"),
    queryFn: loadList<IndexRate>("/index-rates"),
  });
  const profiles = useQuery({
    queryKey: queryKeys.admin.profileCount,
    queryFn: async () =>
      (await api.get<{ count: number }>("/investment-profiles/count")).data
        .count,
  });
  return { analytics, users, vehicles, pending, partners, rates, profiles };
}
