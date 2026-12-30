"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatDate } from "@/lib/format";
import { useMyInquiries, useReceivingProviders } from "../hooks/useInquiries";
import { isOpenInquiry } from "../inquiry-status";
import type { InquiryTerms } from "../types/inquiry";
import { InquiryForm } from "./InquiryForm";

/** Poziv na slanje upita; ne prikazuje se kada kuća ne prima upite. */
export function InquiryPrompt({
  providerId,
  terms,
}: {
  providerId: string | undefined;
  terms: InquiryTerms;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: receiving } = useReceivingProviders();
  const { data: inquiries } = useMyInquiries();
  if (!receiving || !inquiries) return null;

  const sent = inquiries.find(
    (inquiry) =>
      inquiry.productId === terms.productId &&
      inquiry.assetId === terms.assetId &&
      isOpenInquiry(inquiry),
  );
  const canSend = !!providerId && receiving.includes(providerId);
  if (!sent && !canSend) return null;

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border-2 border-foreground p-5">
      <div className="max-w-prose">
        <h2 className="text-xl font-extrabold tracking-tight">
          {sent ? "Upit je poslat" : "Zanima vas ova ponuda?"}
        </h2>
        <p className="text-subtle">
          {sent
            ? `${sent.providerName} ima vaše podatke od ${formatDate(sent.createdAt)}`
            : "Pošaljite upit, pa će vas kuća kontaktirati. Pre slanja vidite tačno koje podatke dobija."}
        </p>
      </div>
      {sent ? (
        <Link
          href="/dashboard/upiti"
          className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
        >
          Pogledajte upit
        </Link>
      ) : (
        <Button size="lg" onClick={() => setIsOpen(true)}>
          Pošaljite upit
        </Button>
      )}
      {isOpen && (
        <Modal title="Upit za ponudu" onClose={() => setIsOpen(false)}>
          <InquiryForm terms={terms} onClose={() => setIsOpen(false)} />
        </Modal>
      )}
    </section>
  );
}
