import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { getApiErrorMessage } from "@/lib/api-error";
import { useUpdateProfile } from "../hooks/useProfile";
import { vatLabel } from "../labels";
import type { BusinessProfile } from "../types/profile";
import {
  fromOptionalAmount,
  moneyInputProps,
  moneyRules,
  ProfileFormShell,
  toOptionalAmount,
} from "./form-parts";

interface Fields {
  revenue: number;
  ebitda: number;
  debt: number;
  limits: number;
  savings: number;
  netProfit: number;
  vat: "yes" | "no";
}

const VAT_OPTIONS = [
  { value: "yes", label: vatLabel(true) },
  { value: "no", label: vatLabel(false) },
];

export function BusinessForm({
  profile,
  onClose,
}: {
  profile: BusinessProfile;
  onClose: () => void;
}) {
  const update = useUpdateProfile();
  const { register, handleSubmit, formState } = useForm<Fields>({
    defaultValues: {
      revenue: Number(profile.annual_revenue),
      ebitda: Number(profile.ebitda),
      debt: Number(profile.external_monthly_debt),
      limits: Number(profile.credit_limits),
      savings: fromOptionalAmount(profile.savings),
      netProfit: fromOptionalAmount(profile.net_profit),
      vat: profile.is_tax_payer ? "yes" : "no",
    },
  });
  const { errors } = formState;

  const save = handleSubmit((fields) =>
    update.mutate(
      {
        kind: "business",
        data: {
          annual_revenue: fields.revenue,
          ebitda: fields.ebitda,
          external_monthly_debt: fields.debt,
          credit_limits: fields.limits,
          savings: toOptionalAmount(fields.savings),
          net_profit: toOptionalAmount(fields.netProfit),
          is_tax_payer: fields.vat === "yes",
        },
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <ProfileFormShell
      onSubmit={save}
      onCancel={onClose}
      isSaving={update.isPending}
      error={
        update.error &&
        getApiErrorMessage(update.error, "Čuvanje profila nije uspelo.")
      }
    >
      <Input
        id="ebitda"
        label="EBITDA godišnje (€)"
        error={errors.ebitda?.message}
        {...moneyInputProps}
        {...register("ebitda", moneyRules({ allowNegative: true }))}
      />
      <Input
        id="netProfit"
        label="Neto dobit godišnje (€)"
        hint="Nije obavezno. Iz nje procenjujemo porez, koji umanjuje zaradu za rate."
        error={errors.netProfit?.message}
        {...moneyInputProps}
        {...register(
          "netProfit",
          moneyRules({ allowNegative: true, optional: true }),
        )}
      />
      <Input
        id="debt"
        label="Rate koje firma već plaća mesečno (€)"
        error={errors.debt?.message}
        {...moneyInputProps}
        {...register("debt", moneyRules())}
      />
      <Input
        id="limits"
        label="Limit kartica i minusa, ukupno (€)"
        hint="Banke obično 5% limita računaju kao mesečnu ratu, i kada ga ne koristite."
        error={errors.limits?.message}
        {...moneyInputProps}
        {...register("limits", moneyRules())}
      />
      <Input
        id="savings"
        label="Novac na računima firme (€)"
        hint="Nije obavezno."
        error={errors.savings?.message}
        {...moneyInputProps}
        {...register("savings", moneyRules({ optional: true }))}
      />
      <Input
        id="revenue"
        label="Godišnji prihod (€)"
        error={errors.revenue?.message}
        {...moneyInputProps}
        {...register("revenue", moneyRules())}
      />
      <Select
        id="vat"
        label="Firma je u sistemu PDV-a"
        options={VAT_OPTIONS}
        {...register("vat")}
      />
    </ProfileFormShell>
  );
}
