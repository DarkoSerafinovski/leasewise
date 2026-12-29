"use client";

import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { AuthLayout } from "@/components/public/AuthLayout";
import { PasswordField } from "@/components/public/PasswordField";
import styles from "@/components/public/auth.module.css";
import { getApiErrorMessage } from "@/lib/api-error";
import { useLinkToken, useResetPassword } from "../hooks/useAccountLinks";

const MIN_LENGTH = 8;

export default function NewPasswordView() {
  const token = useLinkToken();
  const { mutate, isPending, isSuccess, error } = useResetPassword();
  const { register, control, handleSubmit } = useForm({
    defaultValues: { password: "" },
  });
  const password = useWatch({ control, name: "password" });

  return (
    <AuthLayout
      headline="Još samo nova lozinka."
      text="Posle promene se prijavljujete ponovo, na svim uređajima."
      progress={isSuccess ? 1 : Math.min(password.length / MIN_LENGTH, 1) * 0.8}
      isLoading={isPending}
    >
      {isSuccess ? (
        <div role="status">
          <h1>Lozinka je promenjena</h1>
          <p className={styles.message}>
            Svi uređaji su odjavljeni. Prijavite se novom lozinkom.
          </p>
          <Link href="/login" className={styles.submit}>
            Prijavi se
          </Link>
        </div>
      ) : token === "" ? (
        <div>
          <h1>Link nije potpun</h1>
          <p className={styles.message}>
            Otvorite ga ponovo iz emaila ili zatražite nov.
          </p>
          <Link href="/zaboravljena-lozinka" className={styles.submit}>
            Zatraži nov link
          </Link>
        </div>
      ) : (
        <>
          <h1>Nova lozinka</h1>
          <form
            onSubmit={handleSubmit((data) =>
              mutate({ token: token ?? "", password: data.password }),
            )}
            className={styles.form}
          >
            <PasswordField
              id="new-password"
              label="Nova lozinka"
              hint={`Najmanje ${MIN_LENGTH} znakova.`}
              autoComplete="new-password"
              minLength={MIN_LENGTH}
              disabled={isPending}
              {...register("password")}
            />
            {error && (
              <p role="alert" className={styles.error}>
                {getApiErrorMessage(error, "Lozinka nije promenjena.")}
              </p>
            )}
            <button
              type="submit"
              disabled={isPending}
              className={styles.submit}
            >
              {isPending ? "Čuvanje..." : "Sačuvaj lozinku"}
            </button>
          </form>
          <p className={styles.switch}>
            Link ne radi?{" "}
            <Link href="/zaboravljena-lozinka">Zatražite nov</Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
