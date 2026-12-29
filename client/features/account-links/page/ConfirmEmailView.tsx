"use client";

import Link from "next/link";
import { AuthLayout } from "@/components/public/AuthLayout";
import styles from "@/components/public/auth.module.css";
import { getApiErrorMessage } from "@/lib/api-error";
import { useConfirmEmail, useLinkToken } from "../hooks/useAccountLinks";

export default function ConfirmEmailView() {
  const token = useLinkToken();
  const { isSuccess, error } = useConfirmEmail(token);
  const hasFailed = token === "" || Boolean(error);

  return (
    <AuthLayout
      headline="Vaš nalog, vaša adresa."
      text="Na ovu adresu stiže link ako zaboravite lozinku."
      progress={isSuccess ? 1 : 0.5}
      isLoading={!isSuccess && !hasFailed}
    >
      <div role="status">
        {isSuccess ? (
          <>
            <h1>Email je potvrđen</h1>
            <p className={styles.message}>
              Možete da zatvorite ovu stranu ili da nastavite na svoj nalog.
            </p>
          </>
        ) : hasFailed ? (
          <>
            <h1>Email nije potvrđen</h1>
            <p className={styles.message}>
              {token === ""
                ? "Link nije potpun. Otvorite ga ponovo iz emaila."
                : getApiErrorMessage(error, "Pokušajte ponovo za minut.")}
            </p>
            <p className={styles.message}>
              Nov link možete da pošaljete sa početne strane svog naloga.
            </p>
          </>
        ) : (
          <h1>Potvrđujemo email...</h1>
        )}
      </div>
      {(isSuccess || hasFailed) && (
        <Link href="/dashboard" className={styles.submit}>
          Otvori nalog
        </Link>
      )}
    </AuthLayout>
  );
}
