import React from "react";
import { FileText, Edit2, Trash2 } from "lucide-react";
import { DocumentType } from "../hooks/useDocumentTypes";

interface DocumentTypeCardProps {
  documentType: DocumentType;
  onEdit: (docType: DocumentType) => void;
  onDelete: (id: number, name: string) => void;
}

export function DocumentTypeCard({
  documentType,
  onEdit,
  onDelete,
}: DocumentTypeCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-3xl bg-white p-7 border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-6 text-slate-900">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4 p-2">
          <div className="flex items-center space-x-3.5 gap-2">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 shadow-2xs">
              <FileText className="h-10 w-10 p-1" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {documentType.name}
              </h3>
              <p className="text-xs text-slate-600 font-medium">
                Kod:{" "}
                <span className="text-slate-900 font-semibold">
                  {documentType.code}
                </span>
              </p>
            </div>
          </div>

          {documentType.is_mandatory && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold uppercase tracking-wider shrink-0">
              Obavezno
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-200 p-3 gap-2">
        <button
          onClick={() => onEdit(documentType)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 gap-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-blue-600 hover:border-blue-600 hover:text-white transition-all shadow-2xs cursor-pointer"
        >
          <Edit2 className="h-3.5 w-3.5" />
          <span>Izmeni</span>
        </button>

        <button
          onClick={() => onDelete(documentType.id, documentType.name)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 gap-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-600 hover:border-rose-600 hover:text-white transition-all cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Obriši</span>
        </button>
      </div>
    </div>
  );
}
