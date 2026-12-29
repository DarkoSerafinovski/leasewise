import React from "react";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { RegisterFormData } from "../types/register";

interface IndividualFormProps {
  isLoading: boolean;
}

export function IndividualForm({ isLoading }: IndividualFormProps) {
  const { register, watch } = useFormContext<RegisterFormData>();

  const employmentStatus = watch("employment_status");

  const employmentOptions = [
    { value: "employed", label: "Zaposlen" },
    { value: "self_employed", label: "Preduzetnik" },
    { value: "unemployed", label: "Nezaposlen" },
  ];

  const showEmploymentDetails =
    employmentStatus === "employed" || employmentStatus === "self_employed";

  return (
    <div className="space-y-5 animate-fade-in">
      <h2>Lični podaci i zaposlenje</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Ime"
          required
          placeholder="Marko"
          disabled={isLoading}
          {...register("first_name")}
        />
        <Input
          label="Prezime"
          required
          placeholder="Marković"
          disabled={isLoading}
          {...register("last_name")}
        />
      </div>

      <Select
        label="Status zaposlenja"
        options={employmentOptions}
        disabled={isLoading}
        {...register("employment_status")}
      />

      {showEmploymentDetails && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
          <Input
            label="Datum početka zaposlenja"
            type="date"
            disabled={isLoading}
            {...register("employment_start_date")}
          />

          <div className="space-y-1.5 text-left">
            <label className="text-[11px] uppercase font-bold text-subtle tracking-wider block">
              Vrsta ugovora
            </label>
            <ToggleContractButton isLoading={isLoading} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Mesečna neto plata (€)"
          type="number"
          step="0.01"
          placeholder="1200.50"
          disabled={isLoading}
          {...register("monthly_net_income")}
        />
        <Input
          label="Druga mesečna dugovanja (€)"
          type="number"
          step="0.01"
          placeholder="0.00"
          disabled={isLoading}
          {...register("external_monthly_debt")}
        />
      </div>
    </div>
  );
}

function ToggleContractButton({ isLoading }: { isLoading: boolean }) {
  const { watch, setValue } = useFormContext<RegisterFormData>();

  const isPermanent = watch("is_permanently_employed");

  return (
    <div className="grid grid-cols-2 p-1 bg-accent border border-border rounded-xl text-xs font-semibold h-11.5 items-center">
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setValue("is_permanently_employed", true)}
        className={`h-full rounded-lg transition-all ${
          isPermanent
            ? "bg-card text-foreground border border-border shadow-2xs"
            : "text-subtle hover:text-foreground"
        }`}
      >
        Za stalno
      </button>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setValue("is_permanently_employed", false)}
        className={`h-full rounded-lg transition-all ${
          !isPermanent
            ? "bg-card text-foreground border border-border shadow-2xs"
            : "text-subtle hover:text-foreground"
        }`}
      >
        Na određeno
      </button>
    </div>
  );
}
