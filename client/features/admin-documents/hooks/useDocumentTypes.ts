import { api } from "@/lib/api";
import { useState, useCallback } from "react";

export interface DocumentType {
  id: number;
  name: string;
  code: string;
  is_mandatory: boolean;
}

export interface UpsertDocumentTypeDto {
  name: string;
  code: string;
  is_mandatory: boolean;
}

export function useDocumentTypes() {
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocumentTypes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/documents/types");
      setDocumentTypes(response.data);
    } catch (err: unknown) {
      const errorResponse = err as {
        response?: { data?: { message?: string } };
      };
      setError(
        errorResponse.response?.data?.message ||
          (err instanceof Error
            ? err.message
            : "Greška pri učitavanju tipova dokumenata."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Kreiranje novog tipa dokumenta
  const createDocumentType = async (data: UpsertDocumentTypeDto) => {
    try {
      await api.post("/documents/types", data);
      await fetchDocumentTypes();
      return true;
    } catch (err: unknown) {
      const errorResponse = err as {
        response?: { data?: { message?: string } };
      };
      const message =
        errorResponse.response?.data?.message ||
        (err instanceof Error
          ? err.message
          : "Neuspešno kreiranje tipa dokumenta.");
      throw new Error(message);
    }
  };

  // Izmena postojećeg tipa dokumenta
  const updateDocumentType = async (
    id: number,
    data: UpsertDocumentTypeDto,
  ) => {
    try {
      await api.patch(`/documents/types/${id}`, data);
      await fetchDocumentTypes();
      return true;
    } catch (err: unknown) {
      const errorResponse = err as {
        response?: { data?: { message?: string } };
      };
      const message =
        errorResponse.response?.data?.message ||
        (err instanceof Error
          ? err.message
          : "Neuspešna izmena tipa dokumenta.");
      throw new Error(message);
    }
  };

  const deleteDocumentType = async (id: number) => {
    try {
      await api.delete(`/documents/types/${id}`);
      setDocumentTypes((prev) => prev.filter((dt) => dt.id !== id));
      return true;
    } catch (err: unknown) {
      const errorResponse = err as {
        response?: { data?: { message?: string } };
      };
      const message =
        errorResponse.response?.data?.message ||
        (err instanceof Error
          ? err.message
          : "Brisanje nije uspelo. Tip dokumenta je možda u upotrebi.");
      throw new Error(message);
    }
  };

  return {
    documentTypes,
    loading,
    error,
    fetchDocumentTypes,
    createDocumentType,
    updateDocumentType,
    deleteDocumentType,
  };
}
