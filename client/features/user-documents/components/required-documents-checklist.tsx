"use client";

import React from "react";
import {
  DocumentType,
  UserDocument,
  DocumentStatus,
} from "../constants/documents.config";

interface RequiredDocumentsChecklistProps {
  documentTypes: DocumentType[];
  userDocuments: UserDocument[];
}

export function RequiredDocumentsChecklist({
  documentTypes,
  userDocuments,
}: RequiredDocumentsChecklistProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm text-slate-900">
      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-700">
        Potrebna dokumentacija
      </h3>
      <p className="text-xs text-slate-600 leading-relaxed">
        Da bismo uspešno procesirali Vaš profil, potrebno je da otpremite
        sledeće tipove dokumenata definisanih u sistemu:
      </p>

      <div className="space-y-2 pt-1">
        {documentTypes.map((type) => {
          const hasUploaded = userDocuments.some(
            (d) =>
              d.doc_type_id === type.id && d.status !== DocumentStatus.REJECTED,
          );

          return (
            <div
              key={type.id}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {type.name}
                </p>
                <p className="text-[10px] text-slate-500 font-mono truncate">
                  code: {type.code}
                </p>
              </div>
              <div className="shrink-0">
                {hasUploaded ? (
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Poslato
                  </span>
                ) : type.is_mandatory ? (
                  <span className="text-[10px] text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                    Fali
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-semibold px-2 py-0.5">
                    Opciono
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
