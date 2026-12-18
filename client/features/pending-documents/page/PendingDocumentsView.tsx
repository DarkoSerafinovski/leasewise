"use client";

import React, { useEffect } from "react";
import { FileText, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { usePendingDocuments } from "@/features/admin/hooks/usePendingDocuments";
import { PendingDocumentCard } from "../components/PendingDocumentCard";

export default function PendingDocumentsView() {
  const { pendingDocs, fetchPendingDocuments, verifyDocument, loading, error } =
    usePendingDocuments();

  useEffect(() => {
    fetchPendingDocuments();
  }, []);

  const handleVerify = async (
    id: string,
    status: "verified" | "rejected",
    reason?: string,
  ) => {
    try {
      await verifyDocument(id, status, reason);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom obrade dokumenta.";
      alert(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-10 max-w-7xl mx-auto space-y-8">
        <div className="space-y-4">
          <Link
            href="/admin"
            className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Nazad na Dashboard</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="space-y-1">
              <div className="flex items-center space-x-3 gap-2">
                <h1 className="text-3xl font-black tracking-tight text-slate-900">
                  Dokumenti na čekanju
                </h1>
                <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold shadow-2xs">
                  {pendingDocs.length}{" "}
                  {pendingDocs.length === 1 ? "zahtev" : "zahteva"}
                </span>
              </div>
              <p className="text-sm text-slate-600 font-medium">
                Pregledajte i verifikujte priložene dokumente korisnika
                platforme.
              </p>
            </div>
          </div>
        </div>

        {loading && pendingDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-600 font-medium">
              Učitavanje dokumenata...
            </p>
          </div>
        ) : error ? (
          <div className="flex items-center space-x-3 p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-sm shadow-xs">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : pendingDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 border border-slate-200">
              <FileText className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Nema dokumenata na čekanju
              </h3>
              <p className="text-xs text-slate-600">
                Svi priloženi dokumenti su uspešno obrađeni.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {pendingDocs.map((doc) => (
              <PendingDocumentCard
                key={doc.id}
                document={doc}
                onVerify={handleVerify}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
