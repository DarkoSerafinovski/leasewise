import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Clock,
  type LucideIcon,
} from "lucide-react";
import { DocumentFileButton } from "@/features/documents/components/DocumentFileButton";
import {
  DocumentStatus,
  type UserDocument,
} from "@/features/documents/types/document";
import { formatDate } from "@/lib/format";
import type { DocumentRowData } from "../document-rows";
import { DocumentUpload } from "./DocumentUpload";

const STATUS: Record<
  DocumentStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  [DocumentStatus.VERIFIED]: {
    label: "Provereno",
    icon: CheckCircle2,
    className: "text-success",
  },
  [DocumentStatus.PENDING]: {
    label: "Čeka proveru",
    icon: Clock,
    className: "text-foreground",
  },
  [DocumentStatus.REJECTED]: {
    label: "Odbijeno",
    icon: AlertTriangle,
    className: "text-danger",
  },
};
const MISSING = {
  label: "Nije poslato",
  icon: CircleDashed,
  className: "text-subtle",
};

/** Stariji zapisi nemaju sačuvan fajl, pa nema šta da se otvori. */
function OpenButton({ document }: { document: UserDocument }) {
  if (!document.original_name) return null;
  return (
    <DocumentFileButton
      documentId={document.id}
      label="Otvorite"
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-bold underline decoration-2 underline-offset-4 hover:decoration-4 disabled:opacity-60"
    />
  );
}

function EarlierDocuments({ documents }: { documents: UserDocument[] }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-subtle">
        Ranije poslato ({documents.length})
      </summary>
      <ul className="mt-1">
        {documents.map((document) => (
          <li key={document.id} className="flex flex-wrap items-center gap-x-4">
            {formatDate(document.uploaded_at)} (
            {STATUS[document.status].label.toLowerCase()})
            <OpenButton document={document} />
          </li>
        ))}
      </ul>
    </details>
  );
}

interface DocumentRowProps {
  row: DocumentRowData;
  /** Vrsta ne važi za ovaj nalog, pa se nov dokument ne šalje. */
  readOnly?: boolean;
  /** Trenutni prihod sa profila je potvrđen. */
  incomeVerified?: boolean;
}

export function DocumentRow({
  row,
  readOnly = false,
  incomeVerified = true,
}: DocumentRowProps) {
  const { type, latest, earlier } = row;
  const {
    label,
    icon: Icon,
    className,
  } = latest ? STATUS[latest.status] : MISSING;
  const isRejected = latest?.status === DocumentStatus.REJECTED;
  // Odobren je, ali za drugi iznos ili pre više od godinu dana.
  const isOutdated =
    type.proves_income &&
    latest?.status === DocumentStatus.VERIFIED &&
    !incomeVerified;

  return (
    <li className="grid items-start gap-x-8 gap-y-4 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex gap-4">
        <Icon
          className={`mt-0.5 h-7 w-7 shrink-0 ${className}`}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="text-xl leading-snug font-bold">{type.name}</h3>
          <p>
            <span className={`font-semibold ${className}`}>{label}</span>
            {latest && (
              <span className="text-subtle">
                , poslato {formatDate(latest.uploaded_at)}
              </span>
            )}
          </p>
          {isRejected && latest.rejection_reason && (
            <p className="mt-1">Razlog: {latest.rejection_reason}</p>
          )}
          {!latest && type.proves_income && (
            <p className="mt-1 max-w-prose">
              Potvrđuje iznos koji ste uneli na profilu.
            </p>
          )}
          {isOutdated && (
            <p className="mt-1 max-w-prose">
              Više ne važi, jer ste promenili prihod na profilu ili je prošlo
              godinu dana. Pošaljite nov.
            </p>
          )}
          {latest?.original_name && (
            <p className="text-subtle [overflow-wrap:anywhere]">
              {latest.original_name}
            </p>
          )}
          {earlier.length > 0 && <EarlierDocuments documents={earlier} />}
        </div>
      </div>
      <div className="pl-11 sm:pl-0 sm:text-right">
        {latest && (readOnly || !(isRejected || isOutdated)) ? (
          <OpenButton document={latest} />
        ) : (
          <DocumentUpload type={type} isRetry={isRejected || isOutdated} />
        )}
      </div>
    </li>
  );
}
