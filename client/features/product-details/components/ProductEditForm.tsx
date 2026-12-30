"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useIndexRates } from "@/features/index-rates/hooks/useIndexRates";
import { getApiErrorMessage } from "@/lib/api-error";
import { useUpdateFinancialProduct } from "../hooks/useFinancialProductDetails";
import type {
  EligibilityRule,
  FinancialProductDetails,
  ProductConditions,
  TaxRules,
  UpdateFullProductDto,
} from "../types/product-details-types";

type Numeric = number | string | null | undefined;

const CONDITION_FIELDS = [
  ["nominal_interest_rate", "Nominalna kamata (%)"],
  ["effective_interest_rate", "EKS (%)"],
  ["margin", "Marža (%)"],
  ["max_tenure_months", "Najduži rok (meseci)"],
  ["min_down_payment_pct", "Najmanje učešće (%)"],
  ["processing_fee_pct", "Trošak obrade (%)"],
  ["residual_value_pct", "Rezidualna vrednost (%)"],
] as const;

const RULE_FIELDS = [
  ["min_asset_value", "Cena vozila od (€)"],
  ["max_asset_value", "Cena vozila do (€)"],
  ["max_asset_age", "Najveća starost (godine)"],
] as const;

const toOptionalNumber = (value: Numeric) =>
  value === null || value === undefined || value === ""
    ? undefined
    : Number(value);

function toDto(product: FinancialProductDetails): UpdateFullProductDto {
  const { conditions, tax_rules } = product;
  return {
    product_type: product.product_type,
    max_dti_allowed: toOptionalNumber(product.max_dti_allowed),
    currency: product.currency,
    conditions: {
      nominal_interest_rate: Number(conditions.nominal_interest_rate),
      is_variable: conditions.is_variable,
      index_rate_id: conditions.index_rate_id || null,
      margin: toOptionalNumber(conditions.margin),
      min_down_payment_pct: Number(conditions.min_down_payment_pct),
      max_tenure_months: Number(conditions.max_tenure_months),
      effective_interest_rate: Number(conditions.effective_interest_rate),
      processing_fee_pct: toOptionalNumber(conditions.processing_fee_pct),
      residual_value_pct: toOptionalNumber(conditions.residual_value_pct),
    },
    // Pravilo za nekretnine se ne prikazuje, ali se vraća serveru nepromenjeno.
    eligibility: product.eligibility_rules.map((rule) => ({
      asset_type: rule.asset_type,
      min_asset_value: toOptionalNumber(rule.min_asset_value),
      max_asset_value: toOptionalNumber(rule.max_asset_value),
      max_asset_age: toOptionalNumber(rule.max_asset_age),
      is_allowed: rule.is_allowed,
    })),
    taxRules: {
      vat_deductible_pct: Number(tax_rules.vat_deductible_pct),
      expense_recognition_pct: Number(tax_rules.expense_recognition_pct),
      depreciation_acceleration_allowed:
        tax_rules.depreciation_acceleration_allowed,
      is_off_balance_sheet: tax_rules.is_off_balance_sheet,
    },
  };
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 accent-primary"
      />
      {label}
    </label>
  );
}

const legendClassName = "mb-4 text-2xl font-extrabold tracking-tight";
const gridClassName = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

/** Izmena uslova proizvoda, samo za admina. */
export function ProductEditForm({
  product: initialProduct,
  onClose,
}: {
  product: FinancialProductDetails;
  onClose: () => void;
}) {
  const [product, setProduct] = useState(initialProduct);
  const update = useUpdateFinancialProduct(product.id);
  const { rates, fetchRates } = useIndexRates();
  const { conditions, tax_rules: tax } = product;

  useEffect(() => {
    void fetchRates();
  }, [fetchRates]);

  const setCondition = (
    field: keyof ProductConditions,
    value: string | boolean,
  ) =>
    setProduct((current) => ({
      ...current,
      conditions: { ...current.conditions, [field]: value },
    }));
  const setTax = (field: keyof TaxRules, value: string | boolean) =>
    setProduct((current) => ({
      ...current,
      tax_rules: { ...current.tax_rules, [field]: value },
    }));
  const setRule = (
    id: string,
    field: keyof EligibilityRule,
    value: string | boolean,
  ) =>
    setProduct((current) => ({
      ...current,
      eligibility_rules: current.eligibility_rules.map((rule) =>
        rule.id === id ? { ...rule, [field]: value } : rule,
      ),
    }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    update.mutate(toDto(product), { onSuccess: onClose });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-10 border-2 border-foreground p-5 sm:p-7"
    >
      <fieldset>
        <legend className={legendClassName}>Uslovi</legend>
        <div className={gridClassName}>
          {CONDITION_FIELDS.map(([name, label]) => (
            <Input
              key={name}
              id={name}
              label={label}
              type="number"
              min="0"
              step={name === "max_tenure_months" ? 1 : 0.01}
              value={conditions[name] ?? ""}
              onChange={(event) => setCondition(name, event.target.value)}
            />
          ))}
          <Input
            id="max_dti_allowed"
            label="Granica zaduženosti (0,45 je 45%)"
            type="number"
            min="0"
            max="1"
            step="0.01"
            value={product.max_dti_allowed}
            onChange={(event) =>
              setProduct({
                ...product,
                max_dti_allowed: event.target.value as unknown as number,
              })
            }
          />
          <Select
            id="index_rate_id"
            label="Referentna stopa"
            options={[
              { value: "", label: "Bez referentne stope" },
              ...rates.map((rate) => ({
                value: rate.id,
                label: `${rate.name} (${rate.current_value}%)`,
              })),
            ]}
            value={conditions.index_rate_id ?? ""}
            onChange={(event) =>
              setCondition("index_rate_id", event.target.value)
            }
          />
        </div>
        <div className="mt-3">
          <Check
            label="Promenljiva kamata"
            checked={conditions.is_variable}
            onChange={(checked) => setCondition("is_variable", checked)}
          />
        </div>
      </fieldset>

      {product.eligibility_rules
        .filter((rule) => rule.asset_type === "vehicle")
        .map((rule) => (
          <fieldset key={rule.id}>
            <legend className={legendClassName}>Za koja vozila</legend>
            <div className={gridClassName}>
              {RULE_FIELDS.map(([name, label]) => (
                <Input
                  key={name}
                  id={name}
                  label={label}
                  type="number"
                  min="0"
                  step={name === "max_asset_age" ? 1 : 0.01}
                  value={rule[name] ?? ""}
                  onChange={(event) =>
                    setRule(rule.id, name, event.target.value)
                  }
                />
              ))}
            </div>
            <div className="mt-3">
              <Check
                label="Dostupno za vozila"
                checked={rule.is_allowed}
                onChange={(checked) => setRule(rule.id, "is_allowed", checked)}
              />
            </div>
          </fieldset>
        ))}

      <fieldset>
        <legend className={legendClassName}>Za pravna lica</legend>
        <div className={gridClassName}>
          <Input
            id="vat_deductible_pct"
            label="Odbitak PDV-a (%)"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={tax.vat_deductible_pct}
            onChange={(event) =>
              setTax("vat_deductible_pct", event.target.value)
            }
          />
          <Input
            id="expense_recognition_pct"
            label="Priznat trošak kamate ili zakupa (%)"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={tax.expense_recognition_pct}
            onChange={(event) =>
              setTax("expense_recognition_pct", event.target.value)
            }
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-8">
          <Check
            label="Ubrzana amortizacija"
            checked={tax.depreciation_acceleration_allowed}
            onChange={(checked) =>
              setTax("depreciation_acceleration_allowed", checked)
            }
          />
          <Check
            label="Vodi se van bilansa"
            checked={tax.is_off_balance_sheet}
            onChange={(checked) => setTax("is_off_balance_sheet", checked)}
          />
        </div>
      </fieldset>

      {update.error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(update.error, "Izmene nisu sačuvane.")}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={update.isPending}>
          Sačuvajte izmene
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Otkažite
        </Button>
      </div>
    </form>
  );
}
