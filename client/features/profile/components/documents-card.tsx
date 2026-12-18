"use client";

import { FolderOpen, FileText, ArrowUpRight } from "lucide-react";
import { ApiDocument } from "../types/document";

interface DocumentsCardProps {
  documents: ApiDocument[];
  loading: boolean;
}

export function DocumentsCard({ documents, loading }: DocumentsCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm text-slate-900">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <h3 className="text-xs uppercase tracking-wider font-bold text-slate-700 flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-cyan-600 shrink-0" />{" "}
          Dokumentacija
        </h3>
        <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full">
          {documents.length}
        </span>
      </div>

      <div className="space-y-2">
        {loading ? (
          <p className="text-xs font-medium text-slate-500 text-center py-4">
            Učitavanje...
          </p>
        ) : documents.length === 0 ? (
          <p className="text-xs font-medium text-slate-500 text-center py-4">
            Nema verifikovanih dokumenata.
          </p>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate tracking-tight">
                    {doc.type.name}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {doc.uploaded_at}
                  </p>
                </div>
              </div>
              <a
                href={doc.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-cyan-700 hover:border-cyan-200 hover:bg-cyan-50 transition-colors shrink-0"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
