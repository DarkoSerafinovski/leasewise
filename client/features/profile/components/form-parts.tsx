import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

const MAX_AMOUNT = 1_000_000_000;

/** Prazno polje u formi; `optional` pravila ga dozvoljavaju. */
export const toOptionalAmount = (value: number) =>
  Number.isNaN(value) ? null : value;

export const fromOptionalAmount = (value: number | null) =>
  value === null ? NaN : Number(value);

/** Pravila za iznos u evrima, ista kao na serveru (najviše dve decimale). */
export const moneyRules = ({
  allowNegative = false,
  optional = false,
} = {}) => ({
  valueAsNumber: true,
  validate: (value: number) => {
    if (optional && Number.isNaN(value)) return true;
    if (!Number.isFinite(value)) return "Unesite iznos.";
    if (!allowNegative && value < 0) return "Iznos ne može biti negativan.";
    if (Math.abs(value) > MAX_AMOUNT) return "Iznos je prevelik.";
    if (Number(value.toFixed(2)) !== value) {
      return "Iznos može imati najviše dve decimale.";
    }
    return true;
  },
});

export const moneyInputProps = {
  type: "number",
  inputMode: "decimal",
  step: "any",
} as const;

interface ProfileFormShellProps {
  isSaving: boolean;
  error: string | null;
  onSubmit: (event: React.FormEvent) => void;
  onCancel: () => void;
  children: ReactNode;
}

export function ProfileFormShell({
  isSaving,
  error,
  onSubmit,
  onCancel,
  children,
}: ProfileFormShellProps) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
      {error && (
        <p role="alert" className="mt-5 font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" isLoading={isSaving}>
          Sačuvajte
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Odustanite
        </Button>
      </div>
    </form>
  );
}
