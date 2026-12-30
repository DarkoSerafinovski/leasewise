import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type {
  DocumentType,
  UserDocument,
} from "@/features/documents/types/document";
import { summarizeDocuments } from "../utils/dashboard-metrics";
import styles from "./dashboard.module.css";

function describeDocuments(documents: UserDocument[], types: DocumentType[]) {
  const docs = summarizeDocuments(documents, types);
  if (docs.rejected > 0) {
    return `Odbijeno: ${docs.rejected}. Pogledajte razlog i pošaljite ponovo.`;
  }
  if (docs.pending > 0) return `Čeka proveru: ${docs.pending}.`;
  return `Provereno ${docs.mandatoryVerified} od ${docs.mandatoryTotal} obaveznih.`;
}

/** Kuda dalje sa naloga. */
export function NextSteps({
  documents,
  documentTypes,
}: {
  documents: UserDocument[] | undefined;
  documentTypes: DocumentType[] | undefined;
}) {
  const steps = [
    {
      href: "/koji-auto",
      title: "Koji auto mogu?",
      text: "Unesite ušteđevinu i mesečni iznos, pa vidite vozila koja se uklapaju.",
    },
    {
      href: "/dashboard/finansiranje",
      title: "Već otplaćujete kredit?",
      text: "Pratimo EURIBOR i javimo kada se isplati da ga zamenite.",
    },
    {
      href: "/dashboard/documents",
      title: "Dokumenti",
      text:
        documents && documentTypes
          ? describeDocuments(documents, documentTypes)
          : "",
    },
  ];
  return (
    <nav aria-label="Šta još možete" className={styles.steps}>
      {steps.map(({ href, title, text }) => (
        <Link key={href} href={href} className={styles.step}>
          <span className="flex items-center justify-between gap-4 text-xl font-extrabold tracking-tight">
            {title}
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden />
          </span>
          <span className="mt-1 block text-subtle">{text}</span>
        </Link>
      ))}
    </nav>
  );
}
