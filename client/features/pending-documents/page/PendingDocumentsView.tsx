"use client";

import {
  AdminPage,
  EmptyBlock,
  LoadingBlock,
} from "@/features/admin/components/admin-ui";
import { roleLabel } from "@/features/admin/role-label";
import { DocumentFileButton } from "@/features/documents/components/DocumentFileButton";
import { DocumentReview } from "@/features/documents/components/DocumentReview";
import { usePendingDocuments } from "@/features/documents/hooks/useDocuments";
import type { PendingDocument } from "@/features/documents/types/document";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";

function PendingRow({ document }: { document: PendingDocument }) {
  const { type, user } = document;
  return (
    <li className="grid items-start gap-x-8 gap-y-4 border-b border-border py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <h2 className="text-xl leading-snug font-bold">{type.name}</h2>
        <p className="[overflow-wrap:anywhere]">
          {user.email}{" "}
          <span className="text-subtle">
            ({roleLabel(user.role).toLowerCase()}
            {!user.isActive && ", nalog je isključen"})
          </span>
        </p>
        <p className="text-subtle">
          Poslato {formatDate(document.uploaded_at)},{" "}
          {type.is_mandatory ? "obavezan dokument" : "dokument po želji"}
        </p>
        {document.original_name ? (
          <DocumentFileButton
            documentId={document.id}
            label={document.original_name}
            className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 text-left font-bold underline decoration-2 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-4 disabled:opacity-60"
          />
        ) : (
          <p className="mt-1 font-semibold">Fajl nije sačuvan.</p>
        )}
      </div>
      <div className="lg:justify-self-end">
        <DocumentReview
          documentId={document.id}
          provesIncome={type.proves_income}
          declaredIncome={document.declared_income}
          role={user.role}
        />
      </div>
    </li>
  );
}

export default function PendingDocumentsView() {
  const { data, error, isPending } = usePendingDocuments();

  return (
    <AdminPage
      title="Dokumenti na čekanju"
      lead="Otvorite fajl, pa odobrite dokument ili ga odbijte uz razlog."
      error={
        error && getApiErrorMessage(error, "Dokumente nije moguće učitati.")
      }
    >
      {isPending && <LoadingBlock />}
      {data?.length === 0 && (
        <EmptyBlock>Nijedan dokument ne čeka proveru.</EmptyBlock>
      )}
      {data && data.length > 0 && (
        <ul className="border-t-2 border-foreground">
          {data.map((document) => (
            <PendingRow key={document.id} document={document} />
          ))}
        </ul>
      )}
    </AdminPage>
  );
}
