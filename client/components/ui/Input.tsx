import React, { forwardRef, useId } from "react";
import { LucideIcon } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string | null;
  /** Kratko objašnjenje ispod polja. */
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label = "", icon: Icon, error, hint, className = "", id, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="space-y-1.5 text-left">
        {/* Labela sa tvojim tačnim stilom */}
        <label htmlFor={inputId} className="block text-sm font-semibold">
          {label}
        </label>

        <div className="relative">
          {/* Ikonica pozicionirana tačno na levoj strani */}
          {Icon && (
            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          )}

          {/* Input tag sa tvojim tačnim klasama i stanjima fokusa */}
          <input
            id={inputId}
            aria-describedby={hint ? `${inputId}-hint` : undefined}
            ref={ref}
            className={`w-full text-base bg-card border rounded-xl pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 disabled:opacity-50 disabled:bg-accent transition-all font-medium
              ${Icon ? "pl-11" : "pl-4"}
              ${
                error
                  ? "border-danger-solid focus:border-danger-solid focus:ring-danger-border text-danger"
                  : "border-input focus:border-primary focus:ring-ring"
              }
              ${className}`}
            {...props}
          />
        </div>

        {hint && (
          <p id={`${inputId}-hint`} className="text-sm text-subtle">
            {hint}
          </p>
        )}

        {/* Prikaz mikro-greške ispod polja ukoliko postoji */}
        {error && (
          <p className="text-xs font-semibold text-danger pl-1 animate-fade-in">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
