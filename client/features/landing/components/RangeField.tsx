import { useId } from "react";
import styles from "../page/landing.module.css";

interface RangeFieldProps {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

export function RangeField({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: RangeFieldProps) {
  const id = useId();
  const fill = {
    "--fill": `${((value - min) / (max - min)) * 100}%`,
  } as React.CSSProperties;

  return (
    <div className={styles.range}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{display}</output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        style={fill}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
