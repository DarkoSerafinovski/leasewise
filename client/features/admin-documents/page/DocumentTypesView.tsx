"use client";

import React, { useEffect, useState } from "react";
import { FileText, Plus, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import {
  DocumentType,
  UpsertDocumentTypeDto,
  useDocumentTypes,
} from "../hooks/useDocumentTypes";
import { DocumentTypeCard } from "../components/DocumentTypeCard";
import { DocumentTypeModal } from "../components/DocumentTypeModal";

export default function DocumentTypesView() {
  const {
    documentTypes,
    loading,
    error,
    fetchDocumentTypes,
    createDocumentType,
    updateDocumentType,
    deleteDocumentType,
  } = useDocumentTypes();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalInitialData, setModalInitialData] =
    useState<UpsertDocumentTypeDto | null>(null);

  useEffect(() => {
    fetchDocumentTypes();
  }, [fetchDocumentTypes]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setModalInitialData(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (docType: DocumentType) => {
    setEditingId(docType.id);
    setModalInitialData({
      name: docType.name,
      code: docType.code,
      is_mandatory: docType.is_mandatory,
    });
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (data: UpsertDocumentTypeDto) => {
    if (editingId !== null) {
      await updateDocumentType(editingId, data);
    } else {
      await createDocumentType(data);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setModalInitialData(null);
  };

  const handleDelete = async (id: number, name: string) => {
    if (
      !confirm(
        `Da li ste sigurni da želite da obrišete tip dokumenta: "${name}"?`,
      )
    ) {
      return;
    }

    try {
      await deleteDocumentType(id);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Brisanje nije uspelo.";
      alert(errorMessage);
    }
  };

  const getDocumentTypesLabel = (count: number) => {
    if (count === 1) return "tip";
    if (
      count % 10 >= 2 &&
      count % 10 <= 4 &&
      (count % 100 < 10 || count % 100 >= 20)
    ) {
      return "tipa";
    }
    return "tipova";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-10 max-w-7xl mx-auto space-y-8">
        <div className="space-y-4">
          <Link
            href="/admin"
            className="inline-flex items-center space-x-2 text-xs font-semibold gap-1 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Nazad na Dashboard</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="space-y-1">
              <div className="flex items-center space-x-3 gap-2">
                <h1 className="text-3xl font-black tracking-tight text-slate-900">
                  Tipovi dokumenata
                </h1>
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold shadow-2xs">
                  {documentTypes.length}{" "}
                  {getDocumentTypesLabel(documentTypes.length)}
                </span>
              </div>
              <p className="text-sm text-slate-600 font-medium">
                Definišite i upravljajte vrstama dokumenata koje korisnici
                prilažu na platformi.
              </p>
            </div>

            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center justify-center space-x-2 px-5 py-3 gap-1 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all shadow-xs shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Novi tip dokumenta</span>
            </button>
          </div>
        </div>

        {/* Sadržaj */}
        {loading && documentTypes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-600 font-medium">
              Učitavanje tipova dokumenata...
            </p>
          </div>
        ) : error ? (
          <div className="flex items-center space-x-3 p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-sm shadow-xs">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : documentTypes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 border border-slate-200">
              <FileText className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Nema definisanih tipova dokumenata
              </h3>
              <p className="text-xs text-slate-600">
                Kreirajte novi tip dokumenta da biste započeli.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {documentTypes.map((dt) => (
              <DocumentTypeCard
                key={dt.id}
                documentType={dt}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <DocumentTypeModal
          key={editingId ?? "new"}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          initialData={modalInitialData}
          isEditing={editingId !== null}
        />
      </div>
    </div>
  );
}
