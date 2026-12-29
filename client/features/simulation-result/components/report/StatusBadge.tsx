import {
  CircleCheck,
  CircleHelp,
  CircleX,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

export type StatusTone = "success" | "warning" | "danger" | "neutral";

const TONES: Record<StatusTone, { className: string; icon: LucideIcon }> = {
  success: {
    className: "bg-success-soft border-success-border text-success",
    icon: CircleCheck,
  },
  warning: {
    className: "bg-warning-soft border-warning-border text-warning",
    icon: TriangleAlert,
  },
  danger: {
    className: "bg-danger-soft border-danger-border text-danger",
    icon: CircleX,
  },
  neutral: {
    className: "bg-muted border-border text-subtle",
    icon: CircleHelp,
  },
};

/** Status uvek ima i ikonu i tekst, ne samo boju. */
export function StatusBadge({
  tone,
  label,
}: {
  tone: StatusTone;
  label: string;
}) {
  const { className, icon: Icon } = TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </span>
  );
}
