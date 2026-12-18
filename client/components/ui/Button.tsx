import React, { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "success"
    | "warning"
    | "glass"
    | "link";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    "font-semibold rounded-xl transition-all focus:outline-none hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:hover:scale-100";

  const sizes = {
    xs: "px-2.5 py-1.5 text-xs rounded-lg",
    sm: "px-3.5 py-2 text-xs",
    md: "px-6 py-3.5 text-sm",
    lg: "px-8 py-4 text-base",
    xl: "px-10 py-5 text-lg rounded-2xl",
  };

  const variants = {
    primary:
      "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/40",
    secondary:
      "bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800",
    outline:
      "bg-transparent border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white",
    ghost:
      "bg-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-transparent",
    danger:
      "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/40",
    success:
      "bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-950/40",
    warning:
      "bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-950/40",
    glass:
      "bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-md",
    link: "bg-transparent text-emerald-400 hover:underline hover:scale-100 p-0 h-auto rounded-none shadow-none",
  };

  return (
    <button
      className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : null}
      {children}
    </button>
  );
}
