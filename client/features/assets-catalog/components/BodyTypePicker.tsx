import { useId } from "react";
import { Car, type CarBody } from "@/components/public/Car";
import { BODY_TYPE_LABELS } from "@/lib/format";
import styles from "./body-type-picker.module.css";

const BODY_TYPES = Object.keys(BODY_TYPE_LABELS) as CarBody[];

interface BodyTypePickerProps {
  legend: string;
  selected: CarBody[];
  onChange: (selected: CarBody[]) => void;
  /** Filter u katalogu dozvoljava više karoserija, a vozilo ima jednu. */
  multiple?: boolean;
}

/** Izbor karoserije preko istih crteža koji se vide na karticama. */
export function BodyTypePicker({
  legend,
  selected,
  onChange,
  multiple = false,
}: BodyTypePickerProps) {
  const name = useId();

  const toggle = (body: CarBody) => {
    if (!multiple) return onChange([body]);
    onChange(
      selected.includes(body)
        ? selected.filter((item) => item !== body)
        : [...selected, body],
    );
  };

  return (
    <fieldset className={styles.picker}>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className={styles.options}>
        {BODY_TYPES.map((body) => (
          <label key={body} className={styles.option}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              required={!multiple}
              className="sr-only"
              checked={selected.includes(body)}
              onChange={() => toggle(body)}
            />
            <Car body={body} viewBox="0 -60 1000 390" />
            <span>{BODY_TYPE_LABELS[body]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
