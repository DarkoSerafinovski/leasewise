import React, { forwardRef } from "react";
import { LucideIcon } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string | null;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label = "", icon: Icon, error, className = "", id, ...props }, ref) => {
    // Ako id nije prosleđen, pravimo bezbedan fallback za HTML labelu
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5 text-left">
        {/* Labela sa tvojim tačnim stilom */}
        <label
          htmlFor={inputId}
          className="text-[11px] uppercase font-bold text-slate-600 tracking-wider block"
        >
          {label}
        </label>

        <div className="relative">
          {/* Ikonica pozicionirana tačno na levoj strani */}
          {Icon && (
            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          )}

          {/* Input tag sa tvojim tačnim klasama i stanjima fokusa */}
          <input
            id={inputId}
            ref={ref}
            className={`w-full text-sm bg-white border rounded-xl pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:bg-slate-100 transition-all font-medium
              ${Icon ? "pl-11" : "pl-4"}
              ${
                error
                  ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20 text-rose-900"
                  : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-500/20"
              }
              ${className}`}
            {...props}
          />
        </div>

        {/* Prikaz mikro-greške ispod polja ukoliko postoji */}
        {error && (
          <p className="text-[11px] font-semibold text-rose-600 pl-1 animate-fade-in">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
