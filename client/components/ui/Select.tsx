import React, { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string; disabled?: boolean }[];
  error?: string | null;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label = "", options, error, className = "", id, ...props }, ref) => {
    const selectId = id || label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5 text-left w-full">
        <label
          htmlFor={selectId}
          className="text-[11px] uppercase font-bold text-slate-600 tracking-wider block"
        >
          {label}
        </label>
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={`w-full text-sm bg-white border rounded-xl pl-4 pr-10 py-3 text-slate-900 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:bg-slate-100 transition-all font-medium appearance-none cursor-pointer
              ${error ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20 text-rose-900" : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-500/20"}
              ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className="bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
              >
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        </div>
        {error && (
          <p className="text-[11px] font-semibold text-rose-600 pl-1">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
