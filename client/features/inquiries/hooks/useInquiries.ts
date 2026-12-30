import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  Inquiry,
  InquiryDto,
  InquiryPreview,
  InquiryTerms,
} from "../types/inquiry";

export function useMyInquiries() {
  return useQuery({
    queryKey: queryKeys.inquiries.list,
    queryFn: async () => (await api.get<Inquiry[]>("/inquiries")).data,
  });
}

/** Oznake kuća koje primaju upite. */
export function useReceivingProviders() {
  return useQuery({
    queryKey: queryKeys.inquiries.providers,
    queryFn: async () => (await api.get<string[]>("/inquiries/providers")).data,
  });
}

export function useInquiryPreview(terms: InquiryTerms) {
  return useQuery({
    queryKey: queryKeys.inquiries.preview(JSON.stringify(terms)),
    queryFn: async () =>
      (await api.get<InquiryPreview>("/inquiries/preview", { params: terms }))
        .data,
    // Kupac uvek mora da vidi današnje podatke, a ne one iz keša.
    gcTime: 0,
    staleTime: 0,
  });
}

export function useSendInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: InquiryDto) => api.post("/inquiries", dto),
    // I posle greške: podaci su možda promenjeni, pa se prikazuju novi.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.inquiries.all }),
  });
}

export function useWithdrawInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/inquiries/${id}/withdraw`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.inquiries.all }),
  });
}
