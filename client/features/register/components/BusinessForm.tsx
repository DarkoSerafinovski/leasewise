import React from "react";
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
      <h2>Podaci o firmi</h2>

      <Input
        label="Naziv firme"
        required
        placeholder="Tech Solutions d.o.o."
        disabled={isLoading}
        {...register("company_name")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="PIB"
          required
          inputMode="numeric"
          maxLength={9}
          pattern="[0-9]{9}"
          title="PIB ima 9 cifara"
          placeholder="123456788"
          disabled={isLoading}
          {...register("pib")}
        />
        <Input
          label="Matični broj"
          required
          inputMode="numeric"
          maxLength={8}
          pattern="[0-9]{8}"
          title="Matični broj ima 8 cifara"
          placeholder="20245678"
          disabled={isLoading}
          {...register("registration_number")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Godišnji prihod (€)"
          type="number"
          step="0.01"
          placeholder="500000.00"
          disabled={isLoading}
          {...register("annual_revenue")}
        />
        <Input
          label="EBITDA (€)"
          type="number"
          step="0.01"
          placeholder="75000.00"
          disabled={isLoading}
          {...register("ebitda")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Datum osnivanja"
          type="date"
          disabled={isLoading}
          {...register("founded_date")}
        />
        <div className="space-y-1.5 text-left">
          <label className="text-[11px] uppercase font-bold text-subtle tracking-wider block">
            U sistemu PDV-a
          </label>
          <ToggleTaxPayerButton isLoading={isLoading} />
        </div>
      </div>

      <Input
        label="Mesečna dugovanja firme (€)"
        type="number"
        step="0.01"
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
    <div className="grid grid-cols-2 p-1 bg-accent border border-border rounded-xl text-xs font-semibold h-11.5 items-center">
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setValue("is_tax_payer", true)}
        className={`h-full rounded-lg transition-all ${
          isTaxPayer
            ? "bg-card text-foreground border border-border shadow-2xs"
            : "text-subtle hover:text-foreground"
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
            ? "bg-card text-foreground border border-border shadow-2xs"
            : "text-subtle hover:text-foreground"
        }`}
      >
        Ne
      </button>
    </div>
  );
}
