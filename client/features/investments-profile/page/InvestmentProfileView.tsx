"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { RiskQuiz } from "../components/RiskQuiz";
import { RENEWAL_TEXT } from "../renewal-text";
import { useRiskProfile } from "../hooks/useRiskProfile";

export default function InvestmentProfileView() {
  const { data: profile, isPending, error } = useRiskProfile();
  const [isRetaking, setIsRetaking] = useState(false);

  if (error) {
    return (
      <p
        role="alert"
        className="border-2 border-danger p-5 font-semibold text-danger"
      >
        {getApiErrorMessage(error, "Profil trenutno nije dostupan.")}
      </p>
    );
  }
  if (isPending) {
    return (
      <div
        className="h-96 animate-pulse bg-muted"
        role="status"
        aria-label="Učitavanje profila"
      />
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <header>
        <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
          Koliko rizika vam odgovara?
        </h1>
        <p className="mt-3 max-w-prose text-lg text-subtle">
          Pet kratkih pitanja. Po odgovorima vam na strani portfolija pokazujemo
          šta vam odgovara, a šta je rizičnije nego što želite.
        </p>
      </header>

      <section className="max-w-3xl border-2 border-foreground p-5 sm:p-8">
        {!profile || isRetaking ? (
          <RiskQuiz onDone={() => setIsRetaking(false)} />
        ) : (
          <>
            <p className="text-lg text-subtle">Vaš nivo rizika</p>
            <h2 className="text-5xl leading-none font-extrabold tracking-tight">
              {profile.risk_tolerance.name}
            </h2>
            <p className="mt-4 max-w-prose text-lg">
              {profile.risk_tolerance.description}
            </p>
            {profile.last_test_date && (
              <p className="mt-2 text-subtle">
                Poslednji put odgovoreno {formatDate(profile.last_test_date)}
              </p>
            )}
            {profile.renewalReason && (
              <p className="mt-5 border-2 border-warning p-4 font-semibold">
                {RENEWAL_TEXT[profile.renewalReason]}
              </p>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/dashboard/portfolios"
                className="flex min-h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
              >
                Pogledajte portfolije
              </Link>
              <Button variant="outline" onClick={() => setIsRetaking(true)}>
                Odgovorite ponovo
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
