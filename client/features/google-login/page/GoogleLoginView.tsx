"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/public/AuthLayout";
import styles from "@/components/public/auth.module.css";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import { getReturnPath } from "@/lib/return-path";
import { fetchSignedInUser } from "../hooks/useGoogleLogin";

/** Povratak sa Google-a: preuzima podatke o korisniku i vodi dalje. */
export default function GoogleLoginView() {
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    fetchSignedInUser().then(
      (user) => {
        if (!isActive) return;
        login(user);
        router.replace(getReturnPath() ?? "/dashboard");
      },
      (cause: unknown) => {
        if (isActive) {
          setError(getApiErrorMessage(cause, "Prijava nije uspela."));
        }
      },
    );
    return () => {
      isActive = false;
    };
    // Samo jednom, po učitavanju: `login` je nov pri svakom prikazu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthLayout
      headline="Nastavite tamo gde ste stali."
      text="Vaše simulacije, portfoliji i izveštaji su na vašem nalogu."
      progress={1}
      isLoading={!error}
    >
      <h1>{error ? "Prijava nije uspela" : "Prijavljujemo vas"}</h1>
      <p role={error ? "alert" : "status"} className={styles.message}>
        {error ?? "Još samo trenutak."}
      </p>
      {error && (
        <Link href="/login" className={styles.submit}>
          Nazad na prijavu
        </Link>
      )}
    </AuthLayout>
  );
}
