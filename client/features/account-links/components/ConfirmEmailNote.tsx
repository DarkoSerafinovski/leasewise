"use client";

import { Button } from "@/components/ui/Button";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { getApiErrorMessage } from "@/lib/api-error";
import { useResendConfirmation } from "../hooks/useAccountLinks";

/** Podsetnik na pregledu dok adresa nije potvrđena. Ništa ne zaključava. */
export function ConfirmEmailNote() {
  const { data: profile } = useProfile();
  const { mutate, data: message, error, isPending } = useResendConfirmation();
  if (!profile || profile.email_confirmed_at) return null;

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 bg-warning-soft px-5 py-4 sm:px-9">
      <div className="max-w-prose">
        <h2 className="text-lg font-extrabold tracking-tight">
          Potvrdite email adresu
        </h2>
        <p className="text-subtle [overflow-wrap:anywhere]">
          Ako u adresi ima greške, link za novu lozinku ne bi stigao do vas.
          Poruku šaljemo na {profile.email}.
        </p>
        <p
          role="status"
          className={`font-semibold empty:hidden ${error ? "text-danger" : ""}`}
        >
          {error
            ? getApiErrorMessage(error, "Link nije poslat. Pokušajte ponovo.")
            : message}
        </p>
      </div>
      <Button variant="outline" onClick={() => mutate()} disabled={isPending}>
        {isPending ? "Slanje..." : message ? "Pošalji ponovo" : "Pošalji link"}
      </Button>
    </section>
  );
}
