import { useForm, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { getApiErrorMessage } from "@/lib/api-error";
import { useUpdateProfile } from "../hooks/useProfile";
import { contractLabel, EMPLOYMENT_LABELS } from "../labels";
import type { EmploymentStatus, IndividualProfile } from "../types/profile";
import {
  fromOptionalAmount,
  moneyInputProps,
  moneyRules,
  ProfileFormShell,
  toOptionalAmount,
} from "./form-parts";

interface Fields {
  income: number;
  debt: number;
  limits: number;
  savings: number;
  status: EmploymentStatus;
  contract: "permanent" | "temporary";
  startDate: string;
}

const STATUS_OPTIONS = Object.entries(EMPLOYMENT_LABELS).map(
  ([value, label]) => ({ value, label }),
);
const CONTRACT_OPTIONS = [
  { value: "permanent", label: contractLabel(true) },
  { value: "temporary", label: contractLabel(false) },
];

export function IndividualForm({
  profile,
  onClose,
}: {
  profile: IndividualProfile;
  onClose: () => void;
}) {
  const update = useUpdateProfile();
  const { register, handleSubmit, control, formState } = useForm<Fields>({
    defaultValues: {
      income: Number(profile.monthly_net_income),
      debt: Number(profile.external_monthly_debt),
      limits: Number(profile.credit_limits),
      savings: fromOptionalAmount(profile.savings),
      status: profile.employment_status,
      contract: profile.is_permanently_employed ? "permanent" : "temporary",
      startDate: profile.employment_start_date?.slice(0, 10) ?? "",
    },
  });
  const { errors } = formState;
  const isEmployed = useWatch({ control, name: "status" }) !== "unemployed";

  const save = handleSubmit((fields) => {
    const hasJob = fields.status !== "unemployed";
    update.mutate(
      {
        kind: "individual",
        data: {
          monthly_net_income: fields.income,
          external_monthly_debt: fields.debt,
          credit_limits: fields.limits,
          savings: toOptionalAmount(fields.savings),
          employment_status: fields.status,
          is_permanently_employed: hasJob && fields.contract === "permanent",
          employment_start_date: hasJob ? fields.startDate : null,
        },
      },
      { onSuccess: onClose },
    );
  });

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
        id="income"
        label={isEmployed ? "Mesečna neto plata (€)" : "Mesečni prihodi (€)"}
        error={errors.income?.message}
        {...moneyInputProps}
        {...register("income", moneyRules())}
      />
      <Input
        id="debt"
        label="Rate koje već plaćate mesečno (€)"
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
        label="Ušteđevina (€)"
        hint="Nije obavezno."
        error={errors.savings?.message}
        {...moneyInputProps}
        {...register("savings", moneyRules({ optional: true }))}
      />
      <Select
        id="status"
        label="Zaposlenje"
        options={STATUS_OPTIONS}
        {...register("status")}
      />
      {isEmployed && (
        <>
          <Select
            id="contract"
            label="Ugovor"
            options={CONTRACT_OPTIONS}
            {...register("contract")}
          />
          <Input
            id="startDate"
            type="date"
            label="Radite od"
            max={new Date().toISOString().slice(0, 10)}
            error={errors.startDate?.message}
            {...register("startDate", {
              validate: (value, { status }) =>
                status === "unemployed" ||
                (!value
                  ? "Unesite datum."
                  : value <= new Date().toISOString().slice(0, 10) ||
                    "Datum ne može biti u budućnosti."),
            })}
          />
        </>
      )}
    </ProfileFormShell>
  );
}
