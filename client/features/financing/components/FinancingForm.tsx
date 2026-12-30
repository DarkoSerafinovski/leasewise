"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { getApiErrorMessage } from "@/lib/api-error";
import { useEuriborRates, useSaveFinancing } from "../hooks/useFinancings";
import type { FinancingDraft, TrackedType } from "../types/financing";

interface Fields {
  name: string;
  productType: TrackedType;
  remainingDebt: number;
  monthsLeft: number;
  annualRatePct: number;
  /** Prazno: fiksna kamata. */
  indexRateId: string;
  emailAlerts: boolean;
}

/** Granice su iste kao na serveru (`FinancingDto`). */
const between = (min: number, max: number, message: string) => ({
  valueAsNumber: true,
  validate: (value: number) =>
    (Number.isFinite(value) && value >= min && value <= max) || message,
});

const numberProps = {
  type: "number",
  inputMode: "decimal",
  step: "any",
} as const;

export function FinancingForm({
  id,
  draft,
  onClose,
}: {
  /** Bez njega se dodaje novo finansiranje. */
  id?: string;
  draft: FinancingDraft;
  onClose: () => void;
}) {
  const save = useSaveFinancing();
  const { data: profile } = useProfile();
  const { data: rates, error: ratesError } = useEuriborRates();
  const { register, handleSubmit, formState } = useForm<Fields>({
    defaultValues: {
      name: draft.name ?? "",
      productType: draft.productType ?? "CASH_LOAN",
      remainingDebt: draft.remainingDebt ?? NaN,
      monthsLeft: draft.monthsLeft ?? NaN,
      annualRatePct: draft.annualRatePct ?? NaN,
      indexRateId: draft.indexRateId ?? "",
      emailAlerts: draft.emailAlerts ?? true,
    },
  });
  const { errors } = formState;

  const submit = handleSubmit((fields) =>
    save.mutate(
      { id, dto: { ...fields, indexRateId: fields.indexRateId || null } },
      { onSuccess: onClose },
    ),
  );

  if (!rates && !ratesError) {
    return <p role="status">Učitavanje...</p>;
  }

  return (
    <form onSubmit={submit} noValidate>
      <p className="mb-5 max-w-prose text-subtle">
        Unesite stanje na današnji dan. Nalazi se u planu otplate ili u
        aplikaciji banke, odnosno lizing kuće.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Naziv"
          placeholder="Golf, auto kredit"
          maxLength={120}
          error={errors.name?.message}
          {...register("name", {
            validate: (value) => value.trim() !== "" || "Unesite naziv.",
          })}
        />
        <Select
          label="Vrsta"
          options={[
            { value: "CASH_LOAN", label: "Kredit" },
            { value: "FINANCIAL_LEASE", label: "Finansijski lizing" },
          ]}
          {...register("productType")}
        />
        <Input
          label="Preostali dug (€)"
          hint="Samo glavnica, bez buduće kamate."
          error={errors.remainingDebt?.message}
          {...numberProps}
          {...register(
            "remainingDebt",
            between(100, 1_000_000, "Unesite iznos od 100 do 1.000.000."),
          )}
        />
        <Input
          label="Koliko rata je ostalo"
          error={errors.monthsLeft?.message}
          {...numberProps}
          {...register("monthsLeft", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value >= 1 && value <= 120) ||
              "Unesite ceo broj od 1 do 120.",
          })}
        />
        <Input
          label="Nominalna kamata danas (%)"
          hint="Kod promenljive ukupno, zajedno sa EURIBOR-om. Ne EKS."
          error={errors.annualRatePct?.message}
          {...numberProps}
          {...register(
            "annualRatePct",
            between(0, 40, "Unesite kamatu od 0 do 40."),
          )}
        />
        <Select
          label="Da li se kamata menja"
          error={
            ratesError && getApiErrorMessage(ratesError, "Stope nisu učitane.")
          }
          options={[
            { value: "", label: "Ne, fiksna je" },
            ...(rates ?? []).map((rate) => ({
              value: rate.id,
              label: `Da, uz ${rate.name}`,
            })),
          ]}
          {...register("indexRateId")}
        />
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 shrink-0 accent-primary"
          {...register("emailAlerts")}
        />
        <span>
          <span className="block font-semibold">
            Javite mi i emailom kada se refinansiranje isplati
          </span>
          <span className="text-subtle">
            Najviše jednom u tri meseca.
            {profile &&
              !profile.email_confirmed_at &&
              " Prvo potvrdite email adresu na strani „Pregled“, jer na nepotvrđenu ne šaljemo."}
          </span>
        </span>
      </label>

      {save.error && (
        <p role="alert" className="mt-5 font-semibold text-danger">
          {getApiErrorMessage(save.error, "Čuvanje nije uspelo.")}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" isLoading={save.isPending}>
          Sačuvajte
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={save.isPending}
        >
          Odustanite
        </Button>
      </div>
    </form>
  );
}
