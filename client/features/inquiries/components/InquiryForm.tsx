"use client";

import { useId } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/lib/api-error";
import { useInquiryPreview, useSendInquiry } from "../hooks/useInquiries";
import type { InquiryTerms } from "../types/inquiry";
import { InquiryData } from "./InquiryData";

const MAX_MESSAGE = 500;

interface Fields {
  phone: string;
  message: string;
  includeFinances: boolean;
  consent: boolean;
}

/** Kupac vidi tačno ono što kuća dobija, pa tek onda daje saglasnost. */
export function InquiryForm({
  terms,
  onClose,
}: {
  terms: InquiryTerms;
  onClose: () => void;
}) {
  const messageId = useId();
  const { data: preview, error: previewError } = useInquiryPreview(terms);
  const send = useSendInquiry();
  const { register, control, handleSubmit, formState, resetField } =
    useForm<Fields>({
      defaultValues: {
        phone: "",
        message: "",
        includeFinances: false,
        consent: false,
      },
    });
  const { errors } = formState;
  const includeFinances = useWatch({ control, name: "includeFinances" });

  if (previewError) {
    return (
      <p role="alert" className="font-semibold text-danger">
        {getApiErrorMessage(previewError, "Upit trenutno nije moguć.")}
      </p>
    );
  }
  if (!preview) return <p role="status">Učitavanje...</p>;

  const submit = handleSubmit((fields) =>
    send.mutate(
      {
        ...terms,
        ...fields,
        consent: true,
        fingerprint: preview.fingerprint,
      },
      {
        onSuccess: onClose,
        // Saglasnost se daje ponovo, jer su podaci možda drugačiji.
        onError: () => resetField("consent"),
      },
    ),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <p className="max-w-prose text-subtle">
        Kuća dobija samo ono što vidite ovde. Podatke menjate na strani{" "}
        <Link
          href="/dashboard/profile"
          className="font-semibold text-foreground underline underline-offset-4"
        >
          Moj profil
        </Link>
        .
      </p>
      <InquiryData sections={preview.sections} />

      <div className="space-y-5">
        <Input
          label="Telefon, nije obavezno"
          type="tel"
          autoComplete="tel"
          maxLength={25}
          error={errors.phone?.message}
          {...register("phone", {
            validate: (value) =>
              !value.trim() ||
              /^\+?\d[\d\s/()-]{5,24}$/.test(value.trim()) ||
              "Unesite ispravan broj telefona.",
          })}
        />
        <div className="space-y-1.5">
          <label htmlFor={messageId} className="block text-sm font-semibold">
            Poruka, nije obavezno
          </label>
          <textarea
            id={messageId}
            rows={3}
            maxLength={MAX_MESSAGE}
            placeholder="Kada da vas pozovu, šta vas još zanima"
            className="w-full border border-input bg-card px-4 py-3 font-medium placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring focus:outline-none"
            {...register("message")}
          />
        </div>
      </div>

      {preview.finances && (
        <div className="space-y-4 border-2 border-border p-4 sm:p-5">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 shrink-0 accent-primary"
              {...register("includeFinances")}
            />
            <span>
              <span className="block font-semibold">
                Pošaljite i primanja i obaveze
              </span>
              <span className="text-subtle">
                Kuća tada može odmah da proceni zahtev. Bez toga će vas pitati.
              </span>
            </span>
          </label>
          {/* Vidi se samo ono što se šalje, jer na to glasi saglasnost. */}
          {includeFinances && <InquiryData sections={[preview.finances]} />}
        </div>
      )}

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 shrink-0 accent-primary"
            {...register("consent", {
              required: "Za slanje je potrebna vaša saglasnost.",
            })}
          />
          <span className="font-semibold">{preview.consentText}</span>
        </label>
        {errors.consent && (
          <p role="alert" className="mt-2 font-semibold text-danger">
            {errors.consent.message}
          </p>
        )}
      </div>

      {send.error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(send.error, "Upit nije poslat.")}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={send.isPending}>
          Pošaljite upit
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={send.isPending}
        >
          Odustanite
        </Button>
      </div>
    </form>
  );
}
