"use client";

import Link from "next/link";
import type { PendingDocument } from "@/features/documents/types/document";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { AdminPage, LoadingBlock } from "../components/admin-ui";
import { useAdminOverview } from "../hooks/useAdminOverview";

const SHOWN_DOCUMENTS = 4;

const SHORTCUTS = [
  {
    href: "/admin/assets",
    title: "Dodajte vozilo",
    text: "Cena, oprema, održavanje i osiguranje.",
  },
  {
    href: "/admin/financial-products/create",
    title: "Dodajte ponudu",
    text: "Kredit ili lizing jednog provajdera.",
  },
  {
    href: "/admin/index-rates",
    title: "Osvežite stope",
    text: "EURIBOR i BELIBOR menjaju promenljive rate.",
  },
];

const linkClass =
  "font-bold underline decoration-2 underline-offset-4 hover:decoration-4";

function waitingText(count: number) {
  const last = count % 10;
  const isTeen = count % 100 > 10 && count % 100 < 15;
  if (last === 1 && !isTeen) return "dokument čeka proveru";
  if (last > 1 && last < 5 && !isTeen) return "dokumenta čekaju proveru";
  return "dokumenata čeka proveru";
}

/** Glavni posao administratora: dokumenti koji čekaju. */
function WaitingDocuments({ documents }: { documents: PendingDocument[] }) {
  if (documents.length === 0) {
    return (
      <section className="border-2 border-foreground bg-card p-6 sm:p-8">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Nijedan dokument ne čeka proveru
        </h2>
      </section>
    );
  }
  return (
    <section className="grid gap-8 border-2 border-foreground bg-card p-6 sm:p-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
      <div className="flex flex-col items-start">
        <h2 className="font-semibold">
          <span className="block text-7xl leading-none font-extrabold tracking-tight">
            {documents.length}
          </span>
          <span className="mt-2 block text-lg">
            {waitingText(documents.length)}
          </span>
        </h2>
        <Link
          href="/admin/pending-documents"
          className="mt-6 inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
        >
          Pregledajte
        </Link>
      </div>
      <ul className="border-t border-border">
        {documents.slice(0, SHOWN_DOCUMENTS).map((document) => (
          <li
            key={document.id}
            className="flex flex-wrap justify-between gap-x-6 border-b border-border py-3"
          >
            <span className="min-w-0">
              <strong className="block">{document.type.name}</strong>
              <span className="text-subtle [overflow-wrap:anywhere]">
                {document.user.email}
              </span>
            </span>
            <span className="text-subtle">
              {formatDate(document.uploaded_at)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminDashboardView() {
  const { users, pending, profiles } = useAdminOverview();
  const total = users.data?.meta.total;
  const error = users.error ?? pending.error ?? profiles.error;

  return (
    <AdminPage
      title="Pregled"
      error={
        error && getApiErrorMessage(error, "Deo podataka nije moguće učitati.")
      }
    >
      {pending.isPending && <LoadingBlock />}
      {pending.data && <WaitingDocuments documents={pending.data} />}

      <p className="text-2xl leading-snug font-semibold text-balance">
        {total !== undefined && profiles.data !== undefined && (
          <>
            Registrovanih naloga: {total}. Upitnik o riziku je popunilo{" "}
            {profiles.data}.{" "}
            <Link href="/admin/users" className={linkClass}>
              Pogledajte korisnike
            </Link>
          </>
        )}
      </p>

      <ul className="grid border-t-2 border-foreground md:grid-cols-3 md:gap-x-8">
        {SHORTCUTS.map(({ href, title, text }) => (
          <li key={href} className="border-b border-border py-5 md:border-b-0">
            <Link href={href} className={`text-xl ${linkClass}`}>
              {title}
            </Link>
            <p className="mt-1 text-subtle">{text}</p>
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}
