import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  InquirySection,
  InquiryStatus,
} from "@/features/inquiries/types/inquiry";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export type InquiryFilter = InquiryStatus | "withdrawn";

export interface PartnerInquiry {
  id: string;
  /** Oznaka koja ostaje i kada kupac povuče podatke. */
  number: string;
  vehicleName: string;
  productType: string;
  status: InquiryStatus;
  /** `null` posle povlačenja. */
  sharedData: InquirySection[] | null;
  consentText: string;
  createdAt: string;
  withdrawnAt: string | null;
}

interface PartnerInquiryList {
  items: PartnerInquiry[];
  counts: Record<InquiryFilter, number>;
  totalPages: number;
}

export function usePartnerInquiries(
  status: InquiryFilter | undefined,
  page: number,
) {
  return useQuery({
    queryKey: queryKeys.partner.inquiryList(status ?? "all", page),
    queryFn: async () => {
      const { data } = await api.get<PartnerInquiryList>("/partner/inquiries", {
        params: { status, page },
      });
      return data;
    },
    placeholderData: keepPreviousData,
    // Upit ne sme da čeka na kešu; nov stiže i dok je strana otvorena.
    staleTime: 0,
    refetchInterval: 60_000,
  });
}

export function useSetInquiryStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: InquiryStatus) =>
      api.patch(`/partner/inquiries/${id}/status`, { status }),
    // I posle greške: kupac je možda u međuvremenu povukao upit.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.partner.inquiries }),
  });
}

export function useExportInquiries() {
  return useMutation({
    mutationFn: async (status: InquiryFilter | undefined) => {
      const { data } = await api.get<Blob>("/partner/inquiries/export", {
        params: { status },
        responseType: "blob",
      });
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "upiti.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
  });
}
