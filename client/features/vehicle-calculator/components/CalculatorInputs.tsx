import { formatFuelType, formatMonths } from "@/lib/format";
import {
  COST_FIELDS,
  FINANCE_FIELDS,
  FUEL_OPTIONS,
  MAIN_FIELDS,
  MONTH_OPTIONS,
  type CalculatorForm,
  type FieldErrors,
  type NumericField,
} from "../fields";
import type { FuelType, VehicleCostAssumptions } from "../types/vehicle-cost";
import styles from "../page/calculator.module.css";
import { NumberField } from "./NumberField";

interface CalculatorInputsProps {
  form: CalculatorForm;
  errors: FieldErrors;
  assumptions?: VehicleCostAssumptions;
  onChange: (form: CalculatorForm) => void;
}

export function CalculatorInputs({
  form,
  errors,
  assumptions,
  onChange,
}: CalculatorInputsProps) {
  const isElectric = form.fuelType === "electric";
  const hasLeaseOffer = Boolean(form.values.operatingLeaseMonthly?.trim());

  const withFuelUnits = (field: NumericField): NumericField => {
    if (!isElectric) return field;
    if (field.name === "consumptionPer100Km") return { ...field, unit: "kWh" };
    if (field.name === "energyPrice") {
      return { ...field, label: "Cena struje", unit: "€/kWh" };
    }
    return field;
  };

  const renderField = (field: NumericField) => (
    <NumberField
      key={field.name}
      field={withFuelUnits(field)}
      value={form.values[field.name] ?? ""}
      error={errors[field.name]}
      estimate={
        assumptions && field.name in assumptions
          ? assumptions[field.name as keyof VehicleCostAssumptions]
          : undefined
      }
      onChange={(value) =>
        onChange({ ...form, values: { ...form.values, [field.name]: value } })
      }
    />
  );

  // Potrošnja i cena po litru ne važe za kWh, pa se pri promeni goriva brišu.
  const changeFuel = (fuelType: FuelType) =>
    onChange({
      ...form,
      fuelType,
      values: { ...form.values, consumptionPer100Km: "", energyPrice: "" },
    });

  return (
    <form
      className={styles.form}
      aria-label="Podaci o vozilu"
      onSubmit={(event) => event.preventDefault()}
    >
      {MAIN_FIELDS.slice(0, 2).map(renderField)}

      <div>
        <label htmlFor="calc-fuel" className={styles.label}>
          Gorivo
        </label>
        <select
          id="calc-fuel"
          value={form.fuelType}
          onChange={(event) => changeFuel(event.target.value as FuelType)}
          className={styles.input}
        >
          {FUEL_OPTIONS.map((fuel) => (
            <option key={fuel} value={fuel}>
              {formatFuelType(fuel)}
            </option>
          ))}
        </select>
      </div>

      {MAIN_FIELDS.slice(2, 3).map(renderField)}

      <div>
        <label htmlFor="calc-months" className={styles.label}>
          Koliko dugo ga vozite
        </label>
        <select
          id="calc-months"
          value={form.months}
          onChange={(event) =>
            onChange({ ...form, months: Number(event.target.value) })
          }
          className={styles.input}
        >
          {MONTH_OPTIONS.map((months) => (
            <option key={months} value={months}>
              {formatMonths(months)}
            </option>
          ))}
        </select>
      </div>

      {MAIN_FIELDS.slice(3).map(renderField)}

      <details className={styles.details}>
        <summary>Troškovi vožnje</summary>
        <p className={styles.hint}>
          Sivi brojevi su naše procene. Upišite svoje ako ih znate.
        </p>
        <div className={styles.detailsGrid}>{COST_FIELDS.map(renderField)}</div>
      </details>

      <details className={styles.details}>
        <summary>Ponuda banke ili lizing kuće</summary>
        <p className={styles.hint}>
          Bez ponude računamo sa okvirnim uslovima. Sa ponudom je poređenje
          tačnije.
        </p>
        <div className={styles.detailsGrid}>
          {FINANCE_FIELDS.filter(
            ({ name }) => name !== "operatingLeaseDownPayment" || hasLeaseOffer,
          ).map(renderField)}
        </div>
        {hasLeaseOffer && (
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={form.operatingLeaseIncludesServices}
              onChange={(event) =>
                onChange({
                  ...form,
                  operatingLeaseIncludesServices: event.target.checked,
                })
              }
            />
            U ratu ulaze servisi, gume, registracija i kasko
          </label>
        )}
      </details>
    </form>
  );
}
