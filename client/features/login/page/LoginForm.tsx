"use client";

import Link from "next/link";
import { AuthLayout } from "@/components/public/AuthLayout";
import { AuthSwitchLink } from "@/components/public/AuthSwitchLink";
import { PasswordField } from "@/components/public/PasswordField";
import styles from "@/components/public/auth.module.css";
import { GoogleButton } from "@/features/google-login/components/GoogleButton";
import { useLoginForm } from "@/features/login/hooks/useLoginForm";

interface LoginFormProps {
  notice?: string;
  googleError?: string;
}

export default function LoginForm({ notice, googleError }: LoginFormProps) {
  const { register, onSubmit, isLoading, error, progress } = useLoginForm();

  return (
    <AuthLayout
      headline="Nastavite tamo gde ste stali."
      text="Vaše simulacije, portfoliji i izveštaji su na vašem nalogu."
      progress={progress}
      isLoading={isLoading}
    >
      <h1>Prijava</h1>
      {notice && (
        <p role="status" className={styles.message}>
          {notice}
        </p>
      )}
      {googleError && (
        <p role="alert" className={`${styles.message} ${styles.error}`}>
          {googleError}
        </p>
      )}
      <GoogleButton />
      <form onSubmit={onSubmit} className={styles.form}>
        <div>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            disabled={isLoading}
            className={styles.input}
            {...register("email")}
          />
        </div>

        <div>
          <PasswordField
            id="login-password"
            label="Lozinka"
            autoComplete="current-password"
            disabled={isLoading}
            {...register("password")}
          />
          <p className={styles.forgot}>
            <Link href="/zaboravljena-lozinka">Zaboravili ste lozinku?</Link>
          </p>
        </div>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <button type="submit" disabled={isLoading} className={styles.submit}>
          {isLoading ? "Prijavljivanje..." : "Prijavi se"}
        </button>
      </form>
      <p className={styles.switch}>
        Nemate nalog?{" "}
        <AuthSwitchLink href="/register">Registrujte se</AuthSwitchLink>
      </p>
    </AuthLayout>
  );
}
