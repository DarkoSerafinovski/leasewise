"use client";

import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { AuthLayout } from "@/components/public/AuthLayout";
import styles from "@/components/public/auth.module.css";
import { getApiErrorMessage } from "@/lib/api-error";
import { useForgotPassword } from "../hooks/useAccountLinks";

export default function ForgotPasswordView() {
  const { mutate, isPending, isSuccess, error, reset } = useForgotPassword();
  const { register, control, handleSubmit } = useForm({
    defaultValues: { email: "" },
  });
  const email = useWatch({ control, name: "email" });

  return (
    <AuthLayout
      headline="Brzo ste opet na putu."
      text="Pošaljemo link, vi izaberete novu lozinku. Simulacije i portfoliji ostaju na nalogu."
      progress={isSuccess ? 1 : email ? 0.5 : 0}
      isLoading={isPending}
    >
      {isSuccess ? (
        <div role="status">
          <h1>Proverite email</h1>
          <p className={styles.message}>
            Ako postoji nalog sa adresom <strong>{email}</strong>, na nju stiže
            link za novu lozinku. Važi jedan sat.
          </p>
          <p className={styles.message}>
            Nema poruke? Pogledajte i neželjenu poštu.
          </p>
          <button type="button" className={styles.reveal} onClick={reset}>
            Pošalji ponovo ili promeni adresu
          </button>
        </div>
      ) : (
        <>
          <h1>Zaboravljena lozinka</h1>
          <form
            onSubmit={handleSubmit((data) => mutate(data.email))}
            className={styles.form}
          >
            <div>
              <label htmlFor="forgot-email">Email</label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                required
                disabled={isPending}
                className={styles.input}
                {...register("email")}
              />
            </div>
            {error && (
              <p role="alert" className={styles.error}>
                {getApiErrorMessage(
                  error,
                  "Link nije poslat. Pokušajte ponovo.",
                )}
              </p>
            )}
            <button
              type="submit"
              disabled={isPending}
              className={styles.submit}
            >
              {isPending ? "Slanje..." : "Pošalji link"}
            </button>
          </form>
        </>
      )}
      <p className={styles.switch}>
        Setili ste se lozinke? <Link href="/login">Prijavite se</Link>
      </p>
    </AuthLayout>
  );
}
