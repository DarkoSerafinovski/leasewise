import { useState } from "react";
import { AxiosError } from "axios";
import { PendingDocument } from "../types/PendingDocuments";
import { api } from "@/lib/api";

export function usePendingDocuments() {
  const [pendingDocs, setPendingDocs] = useState<PendingDocument[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPendingDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<PendingDocument[]>(`/documents/pending`);

      console.log(response.data);
      setPendingDocs(response.data);
      return response.data;
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        setError(
          err.response?.data?.message ||
            "Greška prilikom učitavanja dokumenata na čekanju.",
        );
      } else {
        setError("Došlo je do neočekivane greške.");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyDocument = async (
    id: string,
    status: "verified" | "rejected",
    rejection_reason?: string,
  ) => {
    try {
      await api.patch(`/documents/${id}/verify`, {
        status,
        ...(status === "rejected" && { rejection_reason }),
      });

      fetchPendingDocuments();

      return true;
    } catch (err: unknown) {
      console.error("Greška pri verifikaciji dokumenta:", err);

      const errorResponse = err as {
        response?: { message?: string; data?: { message?: string } };
      };
      const message =
        errorResponse.response?.message ||
        errorResponse.response?.data?.message ||
        (err instanceof Error
          ? err.message
          : "Neuspešna verifikacija dokumenta.");

      throw new Error(message);
    }
  };

  return {
    pendingDocs,
    pendingCount: pendingDocs.length,
    loading,
    error,
    fetchPendingDocuments,
    verifyDocument,
  };
}
