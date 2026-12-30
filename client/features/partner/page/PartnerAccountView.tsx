"use client";

import { useAuth } from "@/context/AuthContext";
import { AdminPage, LoadingBlock } from "@/features/admin/components/admin-ui";
import { PasswordSection } from "@/features/profile/components/PasswordSection";
import { SessionsSection } from "@/features/profile/components/SessionsSection";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { getApiErrorMessage } from "@/lib/api-error";

export default function PartnerAccountView() {
  const { user } = useAuth();
  const { data: account, error, isPending } = useProfile();

  return (
    <AdminPage
      title="Nalog"
      lead={account && `${account.email}${user ? `, ${user.name}` : ""}`}
      error={error && getApiErrorMessage(error, "Nalog nije moguće učitati.")}
    >
      {isPending && <LoadingBlock />}
      {account && (
        <div className="space-y-10">
          <PasswordSection
            email={account.email}
            hasPassword={account.hasPassword}
          />
          <SessionsSection />
        </div>
      )}
    </AdminPage>
  );
}
