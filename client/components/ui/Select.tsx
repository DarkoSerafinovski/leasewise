import React, { forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Opcije sa istom grupom prikazuju se pod zajedničkim naslovom. */
  group?: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string | null;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label = "", options, error, className = "", id, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    const renderOption = (opt: SelectOption) => (
      <option
        key={opt.value}
        value={opt.value}
        disabled={opt.disabled}
        className="bg-card text-foreground disabled:bg-accent disabled:text-faint"
      >
        {opt.label}
      </option>
    );
    const groups = [
      ...new Set(options.flatMap((opt) => (opt.group ? [opt.group] : []))),
    ];

    return (
      <div className="space-y-1.5 text-left w-full">
        <label htmlFor={selectId} className="block text-sm font-semibold">
          {label}
        </label>
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={`w-full text-base bg-card border rounded-xl pl-4 pr-10 py-3 text-foreground focus:outline-none focus:ring-2 disabled:opacity-50 disabled:bg-accent transition-all font-medium appearance-none cursor-pointer
              ${error ? "border-danger-solid focus:border-danger-solid focus:ring-danger-border text-danger" : "border-input focus:border-primary focus:ring-ring"}
              ${className}`}
            {...props}
          >
            {options.filter((opt) => !opt.group).map(renderOption)}
            {groups.map((group) => (
              <optgroup
                key={group}
                label={group}
                className="bg-card text-subtle"
              >
                {options.filter((opt) => opt.group === group).map(renderOption)}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-faint pointer-events-none" />
        </div>
        {error && (
          <p className="text-xs font-semibold text-danger pl-1">{error}</p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
