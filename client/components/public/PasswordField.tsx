"use client";

import { useState, type ComponentProps } from "react";
import styles from "./auth.module.css";

interface PasswordFieldProps extends ComponentProps<"input"> {
  id: string;
  label: string;
  hint?: string;
}

/** Lozinka sa dugmetom koje je prikazuje. */
export function PasswordField({
  id,
  label,
  hint,
  ...input
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div>
      <div className={styles.fieldHead}>
        <label htmlFor={id}>{label}</label>
        <button
          type="button"
          className={styles.reveal}
          aria-pressed={isVisible}
          aria-controls={id}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          {isVisible ? "Sakrij" : "Prikaži"}
          <span className="sr-only"> lozinku</span>
        </button>
      </div>
      <input
        id={id}
        type={isVisible ? "text" : "password"}
        required
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={styles.input}
        {...input}
      />
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
