"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  useChangePassword,
  useForgotPassword,
} from "@/features/account-links/hooks/useAccountLinks";
import { getApiErrorMessage } from "@/lib/api-error";
import { ProfileFormShell } from "./form-parts";

const MIN_LENGTH = 8;

function PasswordForm({
  email,
  onClose,
}: {
  email: string;
  onClose: () => void;
}) {
  const { mutate, isPending, error } = useChangePassword();
  const { register, handleSubmit, formState } = useForm({
    defaultValues: { current: "", next: "", repeated: "" },
  });
  const { errors } = formState;

  return (
    <ProfileFormShell
      onSubmit={handleSubmit(({ current, next }) =>
        mutate({ currentPassword: current, newPassword: next }),
      )}
      onCancel={onClose}
      isSaving={isPending}
      error={error && getApiErrorMessage(error, "Lozinka nije promenjena.")}
    >
      {/* Da pregledač novu lozinku sačuva uz pravi nalog. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <div className="sm:col-span-2">
        <Input
          label="Trenutna lozinka"
          type="password"
          autoComplete="current-password"
          error={errors.current?.message}
          {...register("current", { required: "Unesite trenutnu lozinku." })}
        />
        <Link
          href="/zaboravljena-lozinka"
          className="mt-2 inline-block font-semibold underline underline-offset-4"
        >
          Zaboravili ste lozinku?
        </Link>
      </div>
      <Input
        label="Nova lozinka"
        type="password"
        autoComplete="new-password"
        hint={`Najmanje ${MIN_LENGTH} znakova.`}
        error={errors.next?.message}
        {...register("next", {
          validate: (value, { current }) => {
            if (value.length < MIN_LENGTH) {
              return `Unesite najmanje ${MIN_LENGTH} znakova.`;
            }
            return (
              value !== current || "Unesite lozinku različitu od trenutne."
            );
          },
        })}
      />
      <Input
        label="Ponovite novu lozinku"
        type="password"
        autoComplete="new-password"
        error={errors.repeated?.message}
        {...register("repeated", {
          validate: (value, { next }) =>
            value === next || "Lozinke se ne poklapaju.",
        })}
      />
    </ProfileFormShell>
  );
}

/** Nalog otvoren preko Google-a: lozinka se postavlja preko linka na email. */
function SetPassword({ email }: { email: string }) {
  const { mutate, isPending, isSuccess, error } = useForgotPassword();
  if (isSuccess) {
    return (
      <p role="status" className="font-semibold">
        Poslali smo link na {email}. Važi jedan sat.
      </p>
    );
  }
  return (
    <>
      <Button
        variant="outline"
        isLoading={isPending}
        onClick={() => mutate(email)}
      >
        Pošaljite mi link
      </Button>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {getApiErrorMessage(error, "Link nije poslat.")}
        </p>
      )}
    </>
  );
}

interface PasswordSectionProps {
  email: string;
  hasPassword: boolean;
}

/** Promena lozinke uz trenutnu lozinku; odjavljuje sve uređaje, pa i ovaj. */
export function PasswordSection({ email, hasPassword }: PasswordSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section id="lozinka" className="scroll-mt-24">
      <h2 className="text-2xl font-extrabold tracking-tight">Lozinka</h2>
      <p className="mt-1 mb-4 max-w-[60ch] text-subtle">
        {hasPassword
          ? "Posle promene se prijavljujete ponovo, na svim uređajima."
          : "Prijavljujete se preko Google-a. Ako želite i lozinku, postavite je preko linka na email."}
      </p>
      {!hasPassword ? (
        <SetPassword email={email} />
      ) : isOpen ? (
        <PasswordForm email={email} onClose={() => setIsOpen(false)} />
      ) : (
        <Button variant="outline" onClick={() => setIsOpen(true)}>
          Promenite lozinku
        </Button>
      )}
    </section>
  );
}
