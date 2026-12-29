"use client";

import Link from "next/link";
import { AuthLayout } from "@/components/public/AuthLayout";
import styles from "@/components/public/auth.module.css";
import RegisterForm from "@/features/register/page/RegisterForm";
import { getApiErrorMessage } from "@/lib/api-error";
import { useGoogleSignup } from "../hooks/useGoogleLogin";

/** Nov korisnik sa Google-a: unosi ono što Google ne zna. */
export default function GoogleSignupView() {
  const { data, error } = useGoogleSignup();
  if (data) return <RegisterForm google={data} />;

  return (
    <AuthLayout
      headline="Krenite u prvu simulaciju."
      text="Još par podataka i nalog je spreman."
      progress={0}
      isLoading={!error}
      isWide
    >
      <h1>{error ? "Počnite ponovo" : "Učitavanje"}</h1>
      {error && (
        <>
          <p role="alert" className={styles.message}>
            {getApiErrorMessage(
              error,
              "Podatke sa Google-a nije moguće učitati.",
            )}
          </p>
          <Link href="/register" className={styles.submit}>
            Nazad na registraciju
          </Link>
        </>
      )}
    </AuthLayout>
  );
}
