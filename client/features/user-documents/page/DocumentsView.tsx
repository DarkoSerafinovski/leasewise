"use client";

import { summarizeDocuments } from "@/features/dashboard/utils/dashboard-metrics";
import {
  useDocumentTypeOptions,
  useMyDocuments,
} from "@/features/documents/hooks/useDocuments";
import { DOCUMENT_UPLOAD_RULES } from "@/features/documents/types/document";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { getApiErrorMessage } from "@/lib/api-error";
import { DocumentRow } from "../components/DocumentRow";
import {
  getDocumentRows,
  getFormerTypes,
  type DocumentRowData,
} from "../document-rows";

function DocumentSection({
  title,
  rows,
  readOnly,
  incomeVerified,
}: {
  title: string;
  rows: DocumentRowData[];
  readOnly?: boolean;
  incomeVerified?: boolean;
}) {
  if (rows.length === 0) return null;
  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <ul className="mt-3 border-t-2 border-foreground">
        {rows.map((row) => (
          <DocumentRow
            key={row.type.id}
            row={row}
            readOnly={readOnly}
            incomeVerified={incomeVerified}
          />
        ))}
      </ul>
    </section>
  );
}

export default function DocumentsView() {
  const documents = useMyDocuments();
  const types = useDocumentTypeOptions();
  const incomeVerified = useProfile().data?.incomeVerified;
  const error = documents.error ?? types.error;
  const data =
    documents.data && types.data
      ? {
          rows: getDocumentRows(types.data, documents.data),
          formerRows: getDocumentRows(
            getFormerTypes(types.data, documents.data),
            documents.data,
          ),
          summary: summarizeDocuments(documents.data, types.data),
        }
      : null;

  return (
    <div className="space-y-10 text-foreground">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Dokumenti
          </h1>
          <p className="mt-2 max-w-[52ch] text-lg text-subtle">
            Svaki dokument proverava administrator. Možete da pošaljete{" "}
            {DOCUMENT_UPLOAD_RULES.allowedLabel}, najviše{" "}
            {DOCUMENT_UPLOAD_RULES.maxSizeLabel}.
          </p>
        </div>
        {data && data.summary.mandatoryTotal > 0 && (
          <p>
            <span className="block text-5xl leading-none font-extrabold tracking-tight">
              {data.summary.mandatoryVerified} od {data.summary.mandatoryTotal}
            </span>
            <span className="mt-2 block font-semibold">
              obaveznih je provereno
            </span>
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(error, "Dokumente nije moguće učitati.")}
        </p>
      )}
      {!data && !error && (
        <div className="min-h-72 animate-pulse bg-muted motion-reduce:animate-none" />
      )}
      {data && (
        <>
          <DocumentSection
            title="Obavezni"
            rows={data.rows.filter(({ type }) => type.is_mandatory)}
            incomeVerified={incomeVerified}
          />
          <DocumentSection
            title="Po želji"
            rows={data.rows.filter(({ type }) => !type.is_mandatory)}
            incomeVerified={incomeVerified}
          />
          <DocumentSection
            title="Više nije potrebno"
            rows={data.formerRows}
            readOnly
          />
        </>
      )}
    </div>
  );
}
