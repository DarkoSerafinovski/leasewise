"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { recordPageEvent } from "@/features/analytics/record-event";
import { isClientRole } from "@/lib/roles";
import { getApiErrorMessage } from "@/lib/api-error";
import { OfferList } from "../components/OfferList";
import { PageHero, toPhoneHref } from "../components/PageHero";
import { TermsInputs } from "../components/TermsInputs";
import { usePageOffers, usePartnerPage } from "../hooks/usePartnerPage";
import { INITIAL_TERMS, readTerms } from "../page-terms";
import type { PartnerPage } from "../types/page";

const LINK =
  "font-bold underline decoration-2 underline-offset-4 hover:decoration-4 wrap-anywhere";

function Contact({ page }: { page: PartnerPage }) {
  return (
    <section>
      <h2 className="border-b-2 border-foreground pb-3 text-3xl font-extrabold tracking-tight">
        Javite nam se
      </h2>
      <address className="mt-5 flex flex-wrap gap-x-12 gap-y-4 text-lg not-italic">
        {page.phone && (
          <a href={toPhoneHref(page.phone)} className={LINK}>
            {page.phone}
          </a>
        )}
        {page.email && (
          <a href={`mailto:${page.email}`} className={LINK}>
            {page.email}
          </a>
        )}
        {page.website && (
          <a
            href={page.website}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            {page.website.replace(/^https?:\/\/(www\.)?|\/$/g, "")}
          </a>
        )}
        {page.address && <span>{page.address}</span>}
      </address>
    </section>
  );
}

function PageContent({ page }: { page: PartnerPage }) {
  const [form, setForm] = useState(INITIAL_TERMS);
  const { errors, terms } = readTerms(form);
  const { data, error, isUpdating } = usePageOffers(page.slug, terms);

  // Partner i administrator dok gledaju stranu nisu kupci.
  const { user } = useAuth();
  const isCounted = !user || isClientRole(user.role);
  useEffect(() => {
    if (isCounted) recordPageEvent(page.slug, "view");
  }, [isCounted, page.slug]);

  /** Svi pozivi i emailovi su linkovi, pa se prate na jednom mestu. */
  const countContact = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest("a");
    if (isCounted && link && /^(tel|mailto):/.test(link.href)) {
      recordPageEvent(page.slug, "contact");
    }
  };

  return (
    <div onClick={countContact}>
      <PageHero page={page}>
        <TermsInputs
          form={form}
          errors={errors}
          onChange={(next) => {
            setForm(next);
            if (isCounted) recordPageEvent(page.slug, "calculation");
          }}
        />
      </PageHero>
      <main className="px-5 py-12 sm:px-10">
        <div className="mx-auto max-w-6xl space-y-14">
          {error && (
            <p role="alert" className="font-semibold text-danger">
              {getApiErrorMessage(error, "Obračun trenutno nije dostupan.")}
            </p>
          )}
          <div
            aria-live="polite"
            aria-busy={isUpdating}
            className={isUpdating || !terms ? "opacity-60" : undefined}
          >
            {data ? (
              <OfferList page={page} offers={data} terms={data.terms} />
            ) : (
              !error && <p>Računamo...</p>
            )}
          </div>
          <Contact page={page} />
        </div>
      </main>
    </div>
  );
}

/** Javna strana kuće ili salona, bez menija platforme. */
export default function PartnerPageView({ slug }: { slug: string }) {
  const { data: page, error, isPending } = usePartnerPage(slug);
  const isMissing = axios.isAxiosError(error) && error.response?.status === 404;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {isPending && <p className="p-10">Učitavanje...</p>}
      {error && (
        <main className="mx-auto w-full max-w-3xl px-5 py-20">
          <h1 className="text-4xl font-extrabold tracking-tight">
            {isMissing ? "Ova strana nije dostupna" : "Strana se nije učitala"}
          </h1>
          <p className="mt-4 text-lg">
            {isMissing
              ? "Proverite adresu ili pitajte partnera od kog ste je dobili."
              : getApiErrorMessage(error, "Pokušajte ponovo.")}
          </p>
        </main>
      )}
      {page && <PageContent page={page} />}
      <footer className="mt-auto border-t border-border px-5 py-6 sm:px-10">
        <p className="mx-auto max-w-6xl text-subtle">
          Obračun služi za poređenje i nije obavezujuća ponuda. Konačne uslove
          daje kuća posle provere zahteva. Obračun radi{" "}
          <Link href="/" className={LINK}>
            Leasewise
          </Link>
          .
        </p>
      </footer>
    </div>
  );
}
