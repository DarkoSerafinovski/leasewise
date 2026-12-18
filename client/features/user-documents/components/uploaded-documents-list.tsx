"use client";

import React from "react";
import {
  FileText,
  ExternalLink,
  Info,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import {
  ApiDocument,
  DocumentStatus,
  DocumentType,
} from "../../profile/types/document";

interface UploadedDocumentsListProps {
  documents: ApiDocument[];
  documentTypes: DocumentType[];
}

export function UploadedDocumentsList({
  documents,
  documentTypes,
}: UploadedDocumentsListProps) {
  const getDocTypeInfo = (typeId: number) => {
    return (
      documentTypes.find((t) => t.id === typeId) || {
        name: "Nepoznat dokument",
        is_mandatory: false,
      }
    );
  };

  return (
    <div className="space-y-4 text-slate-900">
      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-600">
        Otpremljeni dokumenti ({documents.length})
      </h3>

      <div className="space-y-3">
        {documents.map((doc) => {
          const typeInfo = getDocTypeInfo(doc.doc_type_id);
          const isRejected = doc.status === DocumentStatus.REJECTED;

          return (
            <div
              key={doc.id}
              className={`border rounded-2xl p-4 shadow-sm transition-colors ${
                isRejected
                  ? "bg-rose-50/50 border-rose-200"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center mt-0.5 shrink-0">
                    <FileText className="h-4 w-4 text-slate-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900">
                        {typeInfo.name}
                      </h4>
                      {typeInfo.is_mandatory && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded uppercase tracking-wider">
                          Obavezno
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Otpremljeno:{" "}
                      {new Date(doc.uploaded_at).toLocaleDateString("sr-RS")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={doc.status} />
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-cyan-700 hover:border-cyan-200 hover:bg-cyan-50 transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {isRejected && doc.rejection_reason && (
                <div className="mt-3 sm:ml-12 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
                  <Info className="h-3.5 w-3.5 text-rose-600 mt-0.5 shrink-0" />
                  <div className="text-[11px] text-rose-800 leading-relaxed">
                    <span className="font-bold">Razlog odbijanja:</span>{" "}
                    {doc.rejection_reason}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: DocumentStatus }) {
  switch (status) {
    case DocumentStatus.VERIFIED:
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
          <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Verifikovan
        </span>
      );
    case DocumentStatus.PENDING:
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
          <Clock className="h-3 w-3 text-amber-600" /> Na čekanju
        </span>
      );
    case DocumentStatus.REJECTED:
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-xl">
          <AlertTriangle className="h-3 w-3 text-rose-600" /> Odbijen
        </span>
      );
    default:
      return null;
  }
}
