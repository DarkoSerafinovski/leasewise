import React, { useState } from "react";
import {
  FileText,
  Mail,
  Shield,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { PendingDocument } from "../types/PendingDocuments";

interface PendingDocumentCardProps {
  document: PendingDocument;
  onVerify: (
    id: string,
    status: "verified" | "rejected",
    reason?: string,
  ) => Promise<void>;
}

export function PendingDocumentCard({
  document,
  onVerify,
}: PendingDocumentCardProps) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAction = async (status: "verified" | "rejected") => {
    if (status === "rejected" && !rejectionReason.trim()) {
      alert("Morate navesti razlog odbijanja dokumenta.");
      return;
    }

    setLoading(true);
    try {
      await onVerify(
        document.id,
        status,
        status === "rejected" ? rejectionReason : undefined,
      );
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = new Date(document.uploaded_at).toLocaleString("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="group relative overflow-hidden rounded-3xl bg-white p-8 border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-300 text-slate-900">
      {/* Svetlosni efekat u pozadini */}
      <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-blue-500/5 group-hover:bg-blue-500/10 blur-2xl transition-all duration-500 pointer-events-none" />

      <div className="relative z-10 space-y-6">
        {/* Zaglavlje kartice: Tip dokumenta i badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-200">
          <div className="flex items-start sm:items-center space-x-4 gap-2">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 shadow-2xs mt-0.5 sm:mt-0">
              <FileText className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  {document.type.name}
                </h3>
                {document.type.is_mandatory && (
                  <span className="px-3 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold uppercase tracking-wider">
                    Obavezno
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Kod:{" "}
                <span className="text-slate-900 font-semibold">
                  {document.type.code}
                </span>{" "}
                <span className="mx-2 text-slate-400">•</span> Postavljeno:{" "}
                {formattedDate}
              </p>
            </div>
          </div>

          <a
            href={document.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center space-x-2 px-5 py-3 gap-1 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-blue-600 hover:border-blue-600 hover:text-white transition-all shadow-2xs shrink-0"
          >
            <span>Pregledaj fajl</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
          <div className="space-y-2">
            <span className="text-slate-500 font-bold tracking-wider uppercase text-[10px] block">
              Korisnik (Email)
            </span>
            <div className="flex items-center space-x-2.5 text-slate-900 font-semibold truncate gap-2">
              <Mail className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="truncate">{document.user.email}</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-slate-500 font-bold tracking-wider uppercase text-[10px] block">
              Uloga i status naloga
            </span>
            <div className="flex items-center space-x-2.5 gap-2">
              <Shield className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="text-slate-900 font-semibold capitalize">
                {document.user.role}
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${document.user.isActive ? "bg-emerald-500" : "bg-amber-500"}`}
              />
              <span className="text-slate-600 text-[11px]">
                ({document.user.isActive ? "Aktivan" : "Neaktivan"})
              </span>
            </div>
          </div>
        </div>

        {isRejecting ? (
          <div className="space-y-4 p-5 rounded-2xl bg-rose-50/70 border border-rose-200 animate-fadeIn">
            <div className="flex items-center space-x-2.5 text-rose-700 text-xs font-bold gap-1">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Unesite razlog odbijanja dokumenta:</span>
            </div>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Npr. Dokument nije čitak, istekao je rok važenja..."
              className="w-full h-24 p-3.5 rounded-xl bg-white border border-rose-200 text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-rose-500 transition-colors resize-none shadow-2xs"
            />
            <div className="flex items-center justify-end space-x-3 pt-1 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsRejecting(false);
                  setRejectionReason("");
                }}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Otkaži
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleAction("rejected")}
                className="px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50 shadow-xs"
              >
                {loading ? "Slanje..." : "Potvrdi odbijanje"}
              </button>
            </div>
          </div>
        ) : (
          /* Akcioni tasteri (Odobri / Odbij) */
          <div className="flex items-center justify-end space-x-3.5 pt-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => setIsRejecting(true)}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-2xl gap-1 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-600 hover:border-rose-600 hover:text-white transition-all disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" />
              <span>Odbij</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleAction("verified")}
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl gap-1 bg-emerald-600 border border-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-all shadow-xs disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{loading ? "Obrada..." : "Odobri dokument"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
