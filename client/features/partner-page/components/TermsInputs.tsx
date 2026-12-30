import { formatMonths } from "@/lib/format";
import {
  TERM_FIELDS,
  TERM_MONTHS,
  type TermErrors,
  type TermsForm,
} from "../page-terms";

interface TermsInputsProps {
  form: TermsForm;
  errors: TermErrors;
  onChange: (form: TermsForm) => void;
}

// Polja stoje na boji partnera, pa su uvek bela sa tamnim slovima.
const FIELD =
  "h-13 w-full border-2 border-[#14161c] bg-white px-3 text-lg font-bold text-[#14161c] outline-offset-3 focus-visible:outline-3 focus-visible:outline-current";

export function TermsInputs({ form, errors, onChange }: TermsInputsProps) {
  return (
    <div className="grid max-w-2xl grid-cols-2 items-start gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
      {TERM_FIELDS.map(({ name, label, unit }) => (
        <div key={name}>
          <label htmlFor={`page-${name}`} className="block font-semibold">
            {label}
          </label>
          <div className="relative mt-1.5">
            <input
              id={`page-${name}`}
              inputMode="decimal"
              value={form.values[name]}
              onChange={(event) =>
                onChange({
                  ...form,
                  values: { ...form.values, [name]: event.target.value },
                })
              }
              aria-invalid={errors[name] ? true : undefined}
              aria-describedby={errors[name] ? `page-${name}-error` : undefined}
              className={`${FIELD} pr-12`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#4b4f5b]"
            >
              {unit}
            </span>
          </div>
          {errors[name] && (
            <p id={`page-${name}-error`} className="mt-1 font-bold">
              {errors[name]}
            </p>
          )}
        </div>
      ))}
      <div>
        <label htmlFor="page-months" className="block font-semibold">
          Rok
        </label>
        <select
          id="page-months"
          value={form.months}
          onChange={(event) =>
            onChange({ ...form, months: Number(event.target.value) })
          }
          className={`${FIELD} mt-1.5 cursor-pointer`}
        >
          {TERM_MONTHS.map((months) => (
            <option key={months} value={months}>
              {formatMonths(months)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
