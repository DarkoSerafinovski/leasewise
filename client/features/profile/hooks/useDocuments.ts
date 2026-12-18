import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import { ApiDocument, DocumentStatus } from "../types/document";
import { DocumentType } from "../../user-documents/constants/documents.config";

export const useDocuments = () => {
  const [documents, setDocuments] = useState<ApiDocument[]>([]);
  const [approvedDocuments, setApprovedDocuments] = useState<ApiDocument[]>([]);
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocumentTypes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<DocumentType[]>("/documents/types");
      setDocumentTypes(data);
      setError(null);
    } catch (err) {
      setError("Greska pri ucitavanju");
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<ApiDocument[]>("/documents/my");
      setDocuments(data);
      setError(null);
    } catch (err) {
      setError("Greška pri učitavanju");
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedDocuments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<ApiDocument[]>("/documents/my", {
        params: { status: DocumentStatus.VERIFIED },
      });
      setApprovedDocuments(data);
      setError(null);
    } catch (err) {
      setError("Greška pri učitavanju");
    } finally {
      setLoading(false);
    }
  };

  const uploadDocument = async (typeId: number, fileUrl: string) => {
    setLoading(true);
    try {
      await api.post("/documents/upload", {
        doc_type_id: typeId,
        file_url: fileUrl,
      });

      await fetchDocuments();
    } catch (err) {
      console.error("Greška pri uploadu:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    documents,
    approvedDocuments,
    documentTypes,
    loading,
    error,
    fetchDocuments,
    fetchApprovedDocuments,
    fetchDocumentTypes,
    uploadDocument,
    setDocuments,
    setApprovedDocuments,
    setDocumentTypes,
  };
};
