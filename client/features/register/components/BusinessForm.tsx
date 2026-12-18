import React from "react";
import {
  Building,
  Briefcase,
  Calendar,
  Landmark,
  EuroIcon,
} from "lucide-react";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { RegisterFormData } from "../types/register";

interface BusinessFormProps {
  isLoading: boolean;
}

export function BusinessForm({ isLoading }: BusinessFormProps) {
  const { register } = useFormContext<RegisterFormData>();

  return (
    <div className="space-y-5 animate-fade-in">
      <h3 className="text-xs uppercase tracking-wider font-black text-emerald-700 border-b border-slate-200 pb-2">
        1. Finansijski i pravni podaci firme
      </h3>

      <Input
        label="Naziv Kompanije / Radnje"
        required
        icon={Building}
        placeholder="Tech Solutions d.o.o."
        disabled={isLoading}
        {...register("company_name")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="PIB"
          required
          maxLength={9}
          placeholder="123456789"
          disabled={isLoading}
          {...register("pib")}
        />
        <Input
          label="Matični Broj"
          required
          maxLength={8}
          placeholder="20245678"
          disabled={isLoading}
          {...register("registration_number")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Godišnji Prihod (€)"
          type="number"
          step="0.01"
          icon={EuroIcon}
          placeholder="500000.00"
          disabled={isLoading}
          {...register("annual_revenue")}
        />
        <Input
          label="EBITDA (€)"
          type="number"
          step="0.01"
          icon={Briefcase}
          placeholder="75000.00"
          disabled={isLoading}
          {...register("ebitda")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Datum Osnivanja"
          type="date"
          icon={Calendar}
          disabled={isLoading}
          {...register("founded_date")}
        />
        <div className="space-y-1.5 text-left">
          <label className="text-[11px] uppercase font-bold text-slate-600 tracking-wider block">
            U sistemu PDV-a
          </label>
          <ToggleTaxPayerButton isLoading={isLoading} />
        </div>
      </div>

      <Input
        label="Mesečna dugovanja firme (€)"
        type="number"
        step="0.01"
        icon={Landmark}
        placeholder="0.00"
        disabled={isLoading}
        {...register("external_monthly_debt")}
      />
    </div>
  );
}

function ToggleTaxPayerButton({ isLoading }: { isLoading: boolean }) {
  const { watch, setValue } = useFormContext<RegisterFormData>();

  // Pratimo ravni ključ
  const isTaxPayer = watch("is_tax_payer");

  return (
    <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold h-11.5 items-center">
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setValue("is_tax_payer", true)}
        className={`h-full rounded-lg transition-all ${
          isTaxPayer
            ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        Da
      </button>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setValue("is_tax_payer", false)}
        className={`h-full rounded-lg transition-all ${
          !isTaxPayer
            ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        Ne
      </button>
    </div>
  );
}
