"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { RiskQuiz } from "@/features/investments-profile/components/RiskQuiz";
import { RENEWAL_TEXT } from "@/features/investments-profile/renewal-text";
import { useRiskProfile } from "@/features/investments-profile/hooks/useRiskProfile";

/** Nivo rizika iznad portfolija, ili poziv na upitnik kada ga nema ili je star. */
export function RiskProfileNote({
  onlyRenewal = false,
}: {
  /** Samo podsetnik da upitnik treba ponoviti. */
  onlyRenewal?: boolean;
}) {
  const { data: profile } = useRiskProfile();
  const [isOpen, setIsOpen] = useState(false);

  if (profile === undefined || (onlyRenewal && !profile?.renewalReason)) {
    return null;
  }
  const renewalReason = profile?.renewalReason;

  return (
    <section
      className={`flex flex-wrap items-center justify-between gap-4 border-2 p-5 ${renewalReason ? "border-warning" : "border-foreground"}`}
    >
      <div className="max-w-prose">
        <h2 className="text-xl font-extrabold tracking-tight">
          {profile
            ? `Vaš nivo rizika je ${profile.risk_tolerance.name}`
            : "Ne znate koji portfolio da izaberete?"}
        </h2>
        <p className="text-subtle">
          {profile
            ? renewalReason
              ? RENEWAL_TEXT[renewalReason]
              : profile.risk_tolerance.description
            : "Odgovorite na pet pitanja, pa ćemo označiti šta vam odgovara."}
        </p>
      </div>
      <Button
        variant={profile && !renewalReason ? "outline" : "primary"}
        onClick={() => setIsOpen(true)}
      >
        {profile ? "Odgovorite ponovo" : "Odgovorite na pitanja"}
      </Button>
      {isOpen && (
        <Modal
          title="Koliko rizika vam odgovara?"
          onClose={() => setIsOpen(false)}
        >
          <RiskQuiz onDone={() => setIsOpen(false)} />
        </Modal>
      )}
    </section>
  );
}
