import React from "react";
import { User, Calendar, Landmark, EuroIcon } from "lucide-react";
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
    { value: "employed", label: "Zaposlen (Employed)" },
    { value: "self-employed", label: "Preduzetnik (Self-employed)" },
    { value: "unemployed", label: "Nezaposlen (Unemployed)" },
  ];

  const showEmploymentDetails =
    employmentStatus === "employed" || employmentStatus === "self-employed";

  return (
    <div className="space-y-5 animate-fade-in">
      <h3 className="text-xs uppercase tracking-wider font-black text-emerald-700 border-b border-slate-200 pb-2">
        1. Lični podaci i zaposlenje
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Ime"
          required
          icon={User}
          placeholder="Marko"
          disabled={isLoading}
          {...register("first_name")}
        />
        <Input
          label="Prezime"
          required
          icon={User}
          placeholder="Marković"
          disabled={isLoading}
          {...register("last_name")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="JMBG"
          required
          maxLength={13}
          placeholder="0101990123456"
          disabled={isLoading}
          {...register("jmbg")}
        />
        <Select
          label="Status zaposlenja"
          options={employmentOptions}
          disabled={isLoading}
          {...register("employment_status")}
        />
      </div>

      {showEmploymentDetails && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
          <Input
            label="Datum početka zaposlenja"
            type="date"
            icon={Calendar}
            disabled={isLoading}
            {...register("employment_start_date")}
          />

          <div className="space-y-1.5 text-left">
            <label className="text-[11px] uppercase font-bold text-slate-600 tracking-wider block">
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
          icon={EuroIcon}
          placeholder="1200.50"
          disabled={isLoading}
          {...register("monthly_net_income")}
        />
        <Input
          label="Druga mesečna dugovanja (€)"
          type="number"
          step="0.01"
          icon={Landmark}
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
    <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold h-11.5 items-center">
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setValue("is_permanently_employed", true)}
        className={`h-full rounded-lg transition-all ${
          isPermanent
            ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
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
            ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        Na određeno
      </button>
    </div>
  );
}
