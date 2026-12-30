import { useEffect, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  ManagedPage,
  PageOffers,
  PagePayload,
  PageTerms,
  PartnerPage,
} from "../types/page";

const DEBOUNCE_MS = 350;

export function usePartnerPage(slug: string) {
  return useQuery({
    queryKey: queryKeys.partnerPage.view(slug),
    queryFn: async () =>
      (await api.get<PartnerPage>(`/pages/${encodeURIComponent(slug)}`)).data,
  });
}

/** Rate sa servera; šalje se tek kada kupac zastane sa unosom. */
export function usePageOffers(slug: string, terms: PageTerms | null) {
  const body = terms ? JSON.stringify(terms) : null;
  const [settledBody, setSettledBody] = useState(body);

  useEffect(() => {
    const timer = setTimeout(() => setSettledBody(body), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [body]);

  const query = useQuery({
    queryKey: queryKeys.partnerPage.offers(slug, settledBody ?? ""),
    enabled: settledBody !== null,
    queryFn: async () => ({
      ...(
        await api.post<PageOffers>(
          `/pages/${encodeURIComponent(slug)}/offers`,
          settledBody,
        )
      ).data,
      // Uz rezultat ostaju uslovi za koje je izračunat.
      terms: JSON.parse(settledBody ?? "") as PageTerms,
    }),
    placeholderData: keepPreviousData,
  });
  return {
    ...query,
    isUpdating: body !== settledBody || query.isPlaceholderData,
  };
}

export function useMyPage() {
  return useQuery({
    queryKey: queryKeys.partner.page,
    queryFn: async () => (await api.get<ManagedPage>("/partner/page")).data,
  });
}

function usePageMutation<T>(
  send: (input: T) => Promise<{ data: ManagedPage }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: T) => (await send(input)).data,
    onSuccess: (page) => {
      queryClient.setQueryData(queryKeys.partner.page, page);
      return queryClient.invalidateQueries({
        queryKey: queryKeys.partnerPage.all,
      });
    },
  });
}

export const useSavePage = () =>
  usePageMutation((dto: PagePayload) => api.put("/partner/page", dto));

/** `null` uklanja logo. */
export const useSetLogo = () =>
  usePageMutation((file: File | null) => {
    if (!file) return api.delete("/partner/page/logo");
    const form = new FormData();
    form.append("file", file);
    return api.post("/partner/page/logo", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  });
