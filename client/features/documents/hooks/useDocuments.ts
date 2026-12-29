import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import {
  DocumentStatus,
  type DocumentType,
  type PendingDocument,
  type UserDocument,
  type VerifyDocumentStatus,
} from "../types/document";

/** Dokumenti ulogovanog korisnika (opciono filtrirani po statusu). */
export function useMyDocuments(status?: DocumentStatus) {
  return useQuery({
    queryKey: queryKeys.documents.my(status),
    queryFn: async () => {
      const { data } = await api.get<UserDocument[]>("/documents/my", {
        params: status ? { status } : undefined,
      });
      return data;
    },
  });
}

/** Tipovi dokumenata koje korisnik može da otpremi. */
export function useDocumentTypeOptions() {
  return useQuery({
    queryKey: queryKeys.documents.types,
    queryFn: async () => {
      const { data } = await api.get<DocumentType[]>("/documents/types");
      return data;
    },
    staleTime: 5 * 60_000,
  });
}

interface UploadDocumentInput {
  typeId: number;
  file: File;
}

/** Pravi multipart upload (`file` + `doc_type_id`); osvežava liste dokumenata. */
export function useUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ typeId, file }: UploadDocumentInput) => {
      const form = new FormData();
      form.append("doc_type_id", String(typeId));
      form.append("file", file);
      const { data } = await api.post<{ success: boolean; message: string }>(
        "/documents/upload",
        form,
        // Bez JSON zaglavlja instance; browser sam dodaje boundary.
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.documents.all }),
  });
}

/** Admin: dokumenti na čekanju. */
export function usePendingDocuments() {
  return useQuery({
    queryKey: queryKeys.documents.pending,
    queryFn: async () => {
      const { data } = await api.get<PendingDocument[]>("/documents/pending");
      return data;
    },
  });
}

interface VerifyDocumentInput {
  id: string;
  status: VerifyDocumentStatus;
  reason?: string;
  /** Iznos sa profila koji je upoređen sa dokumentom. */
  confirmedIncome?: number;
}

/** Admin: odobravanje/odbijanje; osvežava liste dokumenata i detalje korisnika. */
export function useVerifyDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      reason,
      confirmedIncome,
    }: VerifyDocumentInput) => {
      await api.patch(`/documents/${id}/verify`, {
        status,
        ...(status === "rejected" && { rejection_reason: reason }),
        confirmed_income: confirmedIncome,
      });
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.documents.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all }),
      ]),
  });
}
