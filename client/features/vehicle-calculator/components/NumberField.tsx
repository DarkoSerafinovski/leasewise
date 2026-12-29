import type { NumericField } from "../fields";
import styles from "../page/calculator.module.css";

interface NumberFieldProps {
  field: NumericField;
  value: string;
  error?: string;
  /** Procena koja važi dok je polje prazno. */
  estimate?: number;
  onChange: (value: string) => void;
}

export function NumberField({
  field,
  value,
  error,
  estimate,
  onChange,
}: NumberFieldProps) {
  const id = `calc-${field.name}`;
  return (
    <div>
      <label htmlFor={id} className={styles.label}>
        {field.label}
      </label>
      <div className={styles.inputWrap}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={field.min}
          max={field.max}
          step={field.step}
          value={value}
          placeholder={estimate === undefined ? undefined : String(estimate)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={styles.input}
        />
        <span className={styles.unit} aria-hidden="true">
          {field.unit}
        </span>
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
