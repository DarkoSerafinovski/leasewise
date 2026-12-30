"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { TextButton } from "@/features/admin/components/admin-ui";
import { queryKeys } from "@/lib/query-keys";
import type { ManagedPage } from "../types/page";

const LINK =
  "font-bold underline decoration-2 underline-offset-4 hover:decoration-4";

/** Dovoljno veliko i za štampu; uvek crno na belom, da ga svaki telefon čita. */
const QR_OPTIONS = { width: 1200, margin: 4 };

export function ShareSection({ page }: { page: ManagedPage }) {
  const [copyResult, setCopyResult] = useState<string | null>(null);
  const url = `${window.location.origin}/p/${page.slug}`;
  const { data: qrCode } = useQuery({
    queryKey: queryKeys.partnerPage.qrCode(url),
    enabled: page.isPublished,
    queryFn: async () => (await import("qrcode")).toDataURL(url, QR_OPTIONS),
    staleTime: Infinity,
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopyResult("Link je kopiran.");
    } catch {
      setCopyResult(
        "Kopiranje nije uspelo. Označite link i kopirajte ga sami.",
      );
    }
  };

  return (
    <section className="border-2 border-foreground p-5 sm:p-7">
      <h2 className="text-2xl font-extrabold tracking-tight">
        {page.isPublished
          ? "Vaša strana je objavljena"
          : "Strana nije objavljena"}
      </h2>
      <div className="mt-4 flex flex-wrap items-center gap-x-10 gap-y-6">
        {page.isPublished && qrCode && (
          <Image
            src={qrCode}
            alt={`QR kod koji vodi na ${url}`}
            width={176}
            height={176}
            className="border border-border"
            unoptimized
          />
        )}
        <div className="min-w-0 space-y-2">
          <p className="text-lg font-semibold wrap-anywhere">{url}</p>
          {page.isPublished ? (
            <>
              <div className="flex flex-wrap items-center gap-x-7">
                <a href={url} target="_blank" rel="noopener" className={LINK}>
                  Otvorite stranu
                </a>
                <TextButton onClick={copy}>Kopirajte link</TextButton>
                {qrCode && (
                  <a
                    href={qrCode}
                    download={`qr-${page.slug}.png`}
                    className={LINK}
                  >
                    Preuzmite QR kod
                  </a>
                )}
              </div>
              {copyResult && <p role="status">{copyResult}</p>}
              <p className="max-w-[55ch] text-subtle">
                Adresa se ne menja, pa QR kod možete da odštampate.
              </p>
            </>
          ) : (
            <p className="max-w-[55ch] text-subtle">
              Adresa počinje da radi kada na dnu označite „Objavite stranu“ i
              sačuvate izmene.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
