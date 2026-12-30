"use client";

import { useQuery } from "@tanstack/react-query";
import { roleLabel } from "@/features/admin/role-label";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { api } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  formatDateTime,
  formatMoney,
  formatMonths,
  formatPercent,
} from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

type Value = string | number | boolean | null;

interface ProductChange {
  id: string;
  action: "created" | "updated";
  changes: { field: string; before: Value; after: Value }[];
  createdAt: string;
  authorRole: string;
  /** Partneru se ne šalje email administratora. */
  authorEmail: string | null;
}

const yesNo = (value: Value) => (value ? "da" : "ne");
const percent = (value: Value) => formatPercent(Number(value));
const money = (value: Value) => formatMoney(Number(value));

const FIELDS: Record<string, [label: string, format: (v: Value) => string]> = {
  is_active: ["Vidljiva kupcima", yesNo],
  product_type: ["Vrsta", (v) => PRODUCT_TYPES[String(v)] ?? String(v)],
  nominal_interest_rate: ["Nominalna kamata", percent],
  is_variable: ["Promenljiva kamata", yesNo],
  index_rate: ["Referentna stopa", String],
  effective_interest_rate: ["EKS", percent],
  margin: ["Marža", percent],
  processing_fee_pct: ["Trošak obrade", percent],
  min_down_payment_pct: ["Najmanje učešće", percent],
  max_tenure_months: ["Najduži rok", (v) => formatMonths(Number(v))],
  residual_value_pct: ["Rezidualna vrednost", percent],
  max_dti_allowed: ["Granica zaduženosti", (v) => percent(Number(v) * 100)],
  min_asset_value: ["Cena vozila od", money],
  max_asset_value: ["Cena vozila do", money],
  max_asset_age: ["Najveća starost", (v) => `${String(v)} god.`],
  is_allowed: ["Dostupno za vozila", yesNo],
  vat_deductible_pct: ["Odbitak PDV-a", percent],
  expense_recognition_pct: ["Priznat trošak", percent],
  depreciation_acceleration_allowed: ["Ubrzana amortizacija", yesNo],
  is_off_balance_sheet: ["Vodi se van bilansa", yesNo],
};

function describe(field: string, value: Value) {
  if (value === null) return "nije uneto";
  return FIELDS[field]?.[1](value) ?? String(value);
}

/** Ko je i kada menjao ponudu, od najnovije izmene. */
export function ChangeHistory({
  productId,
  url,
}: {
  productId: string;
  url: string;
}) {
  const { data, error } = useQuery({
    queryKey: queryKeys.productChanges(productId),
    queryFn: async () => (await api.get<ProductChange[]>(url)).data,
  });

  return (
    <section>
      <h2 className="border-b-2 border-foreground pb-3 text-2xl font-extrabold tracking-tight">
        Istorija izmena
      </h2>
      {error && (
        <p role="alert" className="py-3 font-semibold text-danger">
          {getApiErrorMessage(error, "Istoriju nije moguće učitati.")}
        </p>
      )}
      {data?.length === 0 && (
        <p className="py-3 text-subtle">Još nema zabeleženih izmena.</p>
      )}
      <ol>
        {data?.map((change) => (
          <li
            key={change.id}
            className="grid gap-x-8 gap-y-1 border-b border-border py-4 md:grid-cols-[16rem_minmax(0,1fr)]"
          >
            <div>
              <p className="font-bold">{formatDateTime(change.createdAt)}</p>
              <p className="text-subtle [overflow-wrap:anywhere]">
                {change.authorEmail ?? roleLabel(change.authorRole)}
              </p>
            </div>
            {change.action === "created" ? (
              <p>Ponuda je napravljena.</p>
            ) : (
              <ul>
                {change.changes.map(({ field, before, after }) => (
                  <li key={field}>
                    {FIELDS[field]?.[0] ?? field}: {describe(field, before)}{" "}
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">promenjeno u</span>{" "}
                    <strong>{describe(field, after)}</strong>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
