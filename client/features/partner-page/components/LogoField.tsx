"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { TextButton } from "@/features/admin/components/admin-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { useSetLogo } from "../hooks/usePartnerPage";
import type { ManagedPage } from "../types/page";
import { PageLogo } from "./PageHero";

/** Logo se čuva odmah, nezavisno od ostatka forme. */
export function LogoField({ page }: { page: ManagedPage }) {
  const logo = useSetLogo();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <p className="text-sm font-semibold">Logo</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <PageLogo page={page} />
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Logo"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Da isti fajl može ponovo da se izabere posle greške.
            event.target.value = "";
            if (file) logo.mutate(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          isLoading={logo.isPending}
          onClick={() => inputRef.current?.click()}
        >
          {page.logoVersion ? "Zamenite logo" : "Dodajte logo"}
        </Button>
        {page.logoVersion && (
          <TextButton onClick={() => logo.mutate(null)}>
            Uklonite logo
          </TextButton>
        )}
      </div>
      <p className="mt-1.5 text-sm text-subtle">
        PNG ili JPG do 1 MB, najbolje na beloj ili providnoj podlozi.
      </p>
      {logo.error && (
        <p role="alert" className="mt-1.5 font-semibold text-danger">
          {getApiErrorMessage(logo.error, "Logo nije sačuvan.")}
        </p>
      )}
    </div>
  );
}
