import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

type Id = string | number;

interface AdminResourceConfig<T> {
  /** Ime u ključu keša, npr. `providers`. */
  name: string;
  load: () => Promise<T[]>;
  createUrl: string;
  /** Adresa jedne stavke bez id-a; podrazumevano ista kao `createUrl`. */
  itemUrl?: string;
  updateMethod?: "patch" | "put";
  /** Ostali upiti koji prikazuju iste podatke. */
  alsoInvalidate?: QueryKey[];
}

/** Lista, čuvanje i brisanje stavki jednog administratorskog spiska. */
export function useAdminResource<T, Dto extends object>({
  name,
  load,
  createUrl,
  itemUrl = createUrl,
  updateMethod = "patch",
  alsoInvalidate = [],
}: AdminResourceConfig<T>) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.admin.resource(name);
  const query = useQuery({ queryKey, queryFn: load });

  const refresh = () =>
    Promise.all(
      [queryKey, ...alsoInvalidate].map((key) =>
        queryClient.invalidateQueries({ queryKey: key }),
      ),
    );

  const save = useMutation({
    mutationFn: async ({ id, dto }: { id?: Id; dto: Dto }) => {
      if (id === undefined) await api.post(createUrl, dto);
      else await api[updateMethod](`${itemUrl}/${id}`, dto);
    },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (id: Id) => {
      await api.delete(`${itemUrl}/${id}`);
    },
    onSuccess: refresh,
  });

  return { query, save, remove };
}

/** Učitavanje liste kada je odgovor servera sam niz. */
export const loadList =
  <T>(url: string) =>
  async () =>
    (await api.get<T[]>(url)).data;
