import Link from "next/link";
import { Panel } from "@/components/ui/Panel";
import dashboard from "@/features/dashboard/components/dashboard.module.css";
import type { PendingDocument } from "@/features/documents/types/document";
import type { PartnerAccount } from "@/features/partner-accounts/hooks/usePartnerAccounts";
import { formatDate } from "@/lib/format";

const SHOWN_DOCUMENTS = 4;

function waitingText(count: number) {
  const last = count % 10;
  const isTeen = count % 100 > 10 && count % 100 < 15;
  if (last === 1 && !isTeen) return "dokument čeka proveru";
  if (last > 1 && last < 5 && !isTeen) return "dokumenta čekaju proveru";
  return "dokumenata čeka proveru";
}

/** Posao koji može da uradi samo administrator. */
export function WaitingPanel({
  documents,
  partners,
}: {
  documents: PendingDocument[];
  partners: PartnerAccount[] | undefined;
}) {
  const invited = (partners ?? []).filter(
    ({ isActive, isReady }) => isActive && !isReady,
  );
  return (
    <Panel title="Čeka na vas">
      {documents.length === 0 ? (
        <p className="mt-2 text-lg text-subtle">
          Svi poslati dokumenti su provereni.
        </p>
      ) : (
        <>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
            <strong className="text-6xl leading-none font-extrabold tracking-tight">
              {documents.length}
            </strong>
            <span className="text-lg font-semibold">
              {waitingText(documents.length)}
            </span>
          </p>
          <ul className="mt-5">
            {documents.slice(0, SHOWN_DOCUMENTS).map((document) => (
              <li
                key={document.id}
                className="flex flex-wrap justify-between gap-x-6 border-t border-border py-3"
              >
                <span className="min-w-0">
                  <strong className="block">{document.type.name}</strong>
                  <span className="[overflow-wrap:anywhere] text-subtle">
                    {document.user.email}
                  </span>
                </span>
                <span className="text-subtle">
                  {formatDate(document.uploaded_at)}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/pending-documents"
            className={`mt-4 ${dashboard.primary}`}
          >
            Pregledajte dokumente
          </Link>
        </>
      )}
      {invited.length > 0 && (
        <p className="mt-6 border-t border-border pt-4">
          Partneri koji još nisu postavili lozinku: {invited.length}.{" "}
          <Link
            href="/admin/partneri"
            className="font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
          >
            Pošaljite pozivnicu ponovo
          </Link>
        </p>
      )}
    </Panel>
  );
}
