"use client";

import { RiskProfileNote } from "@/features/investments-portfolio/components/RiskProfileNote";
import { getApiErrorMessage } from "@/lib/api-error";
import { AccountDetails } from "../components/AccountDetails";
import { FinanceSection } from "../components/FinanceSection";
import { PasswordSection } from "../components/PasswordSection";
import { SessionsSection } from "../components/SessionsSection";
import { useProfile } from "../hooks/useProfile";

export default function ProfileView() {
  const { data: profile, isPending, error } = useProfile();

  return (
    <div className="space-y-8 text-foreground">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Moj profil
        </h1>
        <p className="mt-2 max-w-[60ch] text-lg text-subtle">
          Iz prihoda i rata računamo koje ponude možete da priuštite.
        </p>
      </div>

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(error, "Profil nije moguće učitati.")}
        </p>
      )}
      {isPending && (
        <div className="min-h-72 animate-pulse bg-muted motion-reduce:animate-none" />
      )}
      {profile && (
        <>
          <FinanceSection profile={profile} />
          <RiskProfileNote />
          <div className="grid gap-5 lg:grid-cols-2">
            <AccountDetails profile={profile} />
            <PasswordSection
              email={profile.email}
              hasPassword={profile.hasPassword}
            />
            <SessionsSection />
          </div>
        </>
      )}
    </div>
  );
}
