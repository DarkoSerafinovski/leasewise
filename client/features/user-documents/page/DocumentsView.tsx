"use client";

import { useDocuments } from "@/features/profile/hooks/useDocuments";
import React, { useEffect } from "react";
import { DocumentUploadForm } from "../components/documents-upload-form";
import { UploadedDocumentsList } from "../components/uploaded-documents-list";
import { RequiredDocumentsChecklist } from "../components/required-documents-checklist";

export default function DocumentsView() {
  const {
    documents,
    documentTypes,
    fetchDocumentTypes,
    fetchDocuments,
    uploadDocument,
  } = useDocuments();

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    fetchDocumentTypes();
  }, []);

  const handleDocumentUpload = async (typeId: number, file: File) => {
    const mockFileUrl = `storage/users/current_user/${file.name}`;

    try {
      await uploadDocument(typeId, mockFileUrl);
    } catch (error) {
      console.error("Upload failed: ", error);
    }
  };

  return (
    <div className="space-y-8 text-slate-900">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Dokumentacija
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Priložite neophodna dokumenta za verifikaciju Vašeg profila. Zeleni
          statusi su preduslov za odobrenje lizing aplikacija.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <DocumentUploadForm
            documentTypes={documentTypes}
            userDocuments={documents}
            onUpload={handleDocumentUpload}
          />

          <UploadedDocumentsList
            documents={documents}
            documentTypes={documentTypes}
          />
        </div>

        <div className="space-y-6">
          <RequiredDocumentsChecklist
            documentTypes={documentTypes}
            userDocuments={documents}
          />
        </div>
      </div>
    </div>
  );
}
