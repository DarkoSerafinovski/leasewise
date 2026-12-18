import React, { useState } from "react";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { UserDocument } from "../types/Users";
import { Button } from "@/components/ui/Button";

interface DocumentCardProps {
  document: UserDocument;
  onVerify: (
    id: string,
    status: "verified" | "rejected",
    reason?: string,
  ) => Promise<boolean>;
}

export function DocumentCard({ document, onVerify }: DocumentCardProps) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleApprove = async () => {
    setIsLoading(true);
    try {
      await onVerify(document.id, "verified");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectionReason.trim()) return;
    setIsLoading(true);
    try {
      await onVerify(document.id, "rejected", rejectionReason);
      setIsRejecting(false);
      setRejectionReason("");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm">
            <CheckCircle2 className="w-4 h-4" /> Odobreno
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-sm">
            <XCircle className="w-4 h-4" /> Odbijeno
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm">
            <Clock className="w-4 h-4" /> Na čekanju
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-slate-700/80 transition-all shadow-lg backdrop-blur-sm">
      {/* Zaglavlje kartice */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 flex items-center justify-center text-slate-300 border border-slate-700/60 shadow-inner shrink-0">
            <FileText className="w-6 h-6 text-indigo-400" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center flex-wrap gap-2">
              <h4 className="text-slate-100 font-bold text-base tracking-wide">
                {document.type?.name || `Dokument #${document.doc_type_id}`}
              </h4>
              {document.type?.is_mandatory && (
                <span className="text-[11px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md font-semibold tracking-wide">
                  Obavezno
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Uneto:{" "}
              {new Date(document.uploaded_at).toLocaleDateString("sr-RS", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
        <div>{getStatusBadge(document.status)}</div>
      </div>

      {document.status === "rejected" && document.rejection_reason && (
        <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl mt-2 p-4 text-xs text-rose-300 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold text-rose-200 block">
              Razlog odbijanja:
            </span>
            <p className="leading-relaxed">{document.rejection_reason}</p>
          </div>
        </div>
      )}

      {/* Forma za unos razloga odbijanja */}
      {isRejecting && (
        <div className="mt-2 space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 shadow-inner">
          <label className="text-xs text-slate-300 font-semibold block">
            Unesite razlog odbijanja dokumenta:
          </label>
          <input
            type="text"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Npr. Nečitka slika, pogrešan dokument..."
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors shadow-sm"
          />
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button
              variant="outline"
              onClick={() => setIsRejecting(false)}
              disabled={isLoading}
            >
              Otkaži
            </Button>
            <Button
              variant="primary"
              onClick={handleRejectSubmit}
              disabled={!rejectionReason.trim() || isLoading}
            >
              Potvrdi odbijanje
            </Button>
          </div>
        </div>
      )}

      {/* Akcione opcije i pregled */}
      <div className="flex items-center justify-between gap-2.5 pt-4 border-t border-slate-800/80 mt-auto">
        <a
          href={document.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/5 px-3 py-2 rounded-xl border border-indigo-500/10 hover:bg-indigo-500/10"
        >
          <ExternalLink className="w-4 h-4" /> Pregledaj dokument
        </a>

        {document.status === "pending" && !isRejecting && (
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => setIsRejecting(true)}
              disabled={isLoading}
              className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/50"
            >
              Odbij
            </Button>
            <Button
              variant="outline"
              onClick={handleApprove}
              disabled={isLoading}
              className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50"
            >
              Odobri
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
