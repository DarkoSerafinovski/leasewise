"use client";

import dynamic from "next/dynamic";
import { FormProvider } from "react-hook-form";
import { AuthLayout } from "@/components/public/AuthLayout";
import { AuthSwitchLink } from "@/components/public/AuthSwitchLink";
import styles from "@/components/public/auth.module.css";
import { Input } from "@/components/ui/Input";
import { UserRole } from "@/context/AuthContext";
import { GoogleButton } from "@/features/google-login/components/GoogleButton";
import { IndividualForm } from "../components/IndividualForm";
import { useRegisterForm } from "../hooks/useRegisterForm";
import type { GoogleAccount } from "../types/register";

const BusinessForm = dynamic(() =>
  import("../components/BusinessForm").then((mod) => mod.BusinessForm),
);

const ROLES = [
  { value: UserRole.INDIVIDUAL, label: "Fizičko lice" },
  { value: UserRole.BUSINESS, label: "Pravno lice" },
];

export default function RegisterForm({ google }: { google?: GoogleAccount }) {
  const { methods, currentRole, onSubmit, isLoading, error, progress } =
    useRegisterForm(google);
  const { register, setValue } = methods;

  return (
    <AuthLayout
      headline="Krenite u prvu simulaciju."
      text="Prihod i dugovanja služe da simulacija proceni da li rata odgovara vašim mogućnostima."
      progress={progress}
      isLoading={isLoading}
      isWide
    >
      {google ? (
        <>
          <h1>Još par podataka</h1>
          <p className={styles.message}>
            Google je potvrdio adresu <strong>{google.email}</strong>. Unesite
            ostalo i nalog je spreman.
          </p>
        </>
      ) : (
        <>
          <h1>Registracija</h1>
          <GoogleButton />
        </>
      )}

      <fieldset className={styles.roles} disabled={isLoading}>
        <legend className="sr-only">Vrsta naloga</legend>
        {ROLES.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="account-type"
              className="sr-only"
              checked={currentRole === value}
              onChange={() => setValue("role", value)}
            />
            {label}
          </label>
        ))}
      </fieldset>

      <FormProvider {...methods}>
        <form onSubmit={onSubmit} className={styles.form}>
          {currentRole === UserRole.BUSINESS ? (
            <BusinessForm isLoading={isLoading} />
          ) : (
            <IndividualForm isLoading={isLoading} />
          )}

          {!google && (
            <>
              <h2>Podaci za prijavu</h2>
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                required
                disabled={isLoading}
                {...register("email")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Lozinka"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  {...register("password")}
                />
                <Input
                  label="Potvrda lozinke"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  {...register("confirmPassword")}
                />
              </div>
            </>
          )}

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          <button type="submit" disabled={isLoading} className={styles.submit}>
            {isLoading ? "Kreiranje naloga..." : "Napravi nalog"}
          </button>
        </form>
      </FormProvider>
      <p className={styles.switch}>
        Već imate nalog?{" "}
        <AuthSwitchLink href="/login">Prijavite se</AuthSwitchLink>
      </p>
    </AuthLayout>
  );
}
