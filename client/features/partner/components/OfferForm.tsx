"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useIndexRates } from "@/features/index-rates/hooks/useIndexRates";
import {
  AssetType,
  type FinancialProductDetails,
} from "@/features/product-details/types/product-details-types";
import { formatPercent } from "@/lib/format";
import type { OfferPayload } from "../hooks/usePartnerOffers";

/** Ne menja se, pa ne može da bude osnova promenljive kamate. */
const FIXED_RATE_NAME = "Fiksna stopa";

const legendClassName = "mb-4 text-2xl font-extrabold tracking-tight";
const gridClassName = "grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3";

interface OfferFormProps {
  offer?: FinancialProductDetails;
  submitLabel: string;
  isSaving: boolean;
  error: string | null;
  onSubmit: (payload: OfferPayload) => void;
  onCancel: () => void;
  /** Dodatna polja na vrhu (vrsta, kod nove ponude). */
  children?: React.ReactNode;
}

function toPayload(form: FormData): OfferPayload {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const number = (name: string) => Number(text(name));
  const optional = (name: string) =>
    text(name) === "" ? undefined : number(name);
  const isVariable = form.has("is_variable");
  return {
    // Partner unosi procenat, a u bazi je udeo (0,45).
    max_dti_allowed: Math.round(number("max_dti_pct")) / 100,
    conditions: {
      nominal_interest_rate: number("nominal_interest_rate"),
      is_variable: isVariable,
      index_rate_id: isVariable ? text("index_rate_id") || null : null,
      effective_interest_rate: number("effective_interest_rate"),
      processing_fee_pct: number("processing_fee_pct"),
      min_down_payment_pct: number("min_down_payment_pct"),
      max_tenure_months: number("max_tenure_months"),
    },
    vehicle: {
      min_asset_value: optional("min_asset_value"),
      max_asset_value: optional("max_asset_value"),
      max_asset_age: optional("max_asset_age"),
    },
  };
}

/** Uslovi jedne ponude, za novu i za postojeću. */
export function OfferForm({
  offer,
  submitLabel,
  isSaving,
  error,
  onSubmit,
  onCancel,
  children,
}: OfferFormProps) {
  const conditions = offer?.conditions;
  const vehicle = offer?.eligibility_rules.find(
    (rule) => rule.asset_type === AssetType.VEHICLE,
  );
  const { rates, fetchRates } = useIndexRates();
  const [nominal, setNominal] = useState(
    String(conditions?.nominal_interest_rate ?? ""),
  );
  const [isVariable, setIsVariable] = useState(
    conditions?.is_variable ?? false,
  );
  const [indexId, setIndexId] = useState(
    (conditions?.is_variable && conditions.index_rate_id) || "",
  );

  useEffect(() => {
    void fetchRates();
  }, [fetchRates]);

  const index = rates.find((rate) => rate.id === indexId);
  const field = (
    name: string,
    label: string,
    value: number | string | null | undefined,
    limits: { min?: number; max?: number; step?: number },
    isRequired = true,
  ) => (
    <Input
      name={name}
      label={isRequired ? label : `${label}, nije obavezno`}
      type="number"
      step={0.01}
      min={0}
      defaultValue={value ?? ""}
      required={isRequired}
      {...limits}
    />
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(toPayload(new FormData(event.currentTarget)));
      }}
      className="space-y-10 border-2 border-foreground p-5 sm:p-7"
    >
      {children}

      <fieldset>
        <legend className={legendClassName}>Kamata i troškovi</legend>
        <div className={gridClassName}>
          <Input
            name="nominal_interest_rate"
            label={
              isVariable
                ? "Kamata bez referentne stope (%)"
                : "Nominalna kamata (%)"
            }
            type="number"
            step={0.01}
            min={0}
            max={100}
            required
            value={nominal}
            onChange={(event) => setNominal(event.target.value)}
          />
          {field(
            "effective_interest_rate",
            "EKS (%)",
            conditions?.effective_interest_rate,
            { max: 100 },
          )}
          {field(
            "processing_fee_pct",
            "Trošak obrade (%)",
            conditions?.processing_fee_pct,
            { max: 10 },
          )}
          {isVariable && (
            <Select
              name="index_rate_id"
              label="Referentna stopa"
              required
              value={indexId}
              onChange={(event) => setIndexId(event.target.value)}
              options={[
                { value: "", label: "Izaberite", disabled: true },
                ...rates
                  .filter((rate) => rate.name !== FIXED_RATE_NAME)
                  .map((rate) => ({
                    value: rate.id,
                    label: `${rate.name}, ${formatPercent(rate.current_value)}`,
                  })),
              ]}
            />
          )}
        </div>
        <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3 font-semibold">
          <input
            type="checkbox"
            name="is_variable"
            checked={isVariable}
            onChange={(event) => setIsVariable(event.target.checked)}
            className="h-5 w-5 accent-primary"
          />
          Promenljiva kamata
        </label>
        {isVariable && index && nominal !== "" && (
          <p className="mt-2 text-lg" aria-live="polite">
            Kupac danas vidi kamatu od{" "}
            <strong>
              {formatPercent(Number(nominal) + Number(index.current_value))}
            </strong>
            .
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className={legendClassName}>Učešće, rok i zaduženost</legend>
        <div className={gridClassName}>
          {field(
            "min_down_payment_pct",
            "Najmanje učešće (%)",
            conditions?.min_down_payment_pct,
            { max: 100 },
          )}
          {field(
            "max_tenure_months",
            "Najduži rok (meseci)",
            conditions?.max_tenure_months,
            { min: 1, max: 360, step: 1 },
          )}
          {field(
            "max_dti_pct",
            "Najviše prihoda na sve rate (%)",
            offer ? Math.round(Number(offer.max_dti_allowed) * 100) : 50,
            { min: 1, max: 100, step: 1 },
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legendClassName}>Za koja vozila</legend>
        <div className={gridClassName}>
          {field(
            "min_asset_value",
            "Cena od (€)",
            vehicle?.min_asset_value,
            {},
            false,
          )}
          {field(
            "max_asset_value",
            "Cena do (€)",
            vehicle?.max_asset_value,
            {},
            false,
          )}
          {field(
            "max_asset_age",
            "Najveća starost (godine)",
            vehicle?.max_asset_age,
            { max: 30, step: 1 },
            false,
          )}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={isSaving}>
          {submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Odustanite
        </Button>
      </div>
    </form>
  );
}
