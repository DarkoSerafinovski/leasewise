interface DashboardCardProps {
  label: string;
  value: string;
  subtext: string;
  icon: React.ElementType;
  isNegative?: boolean | null;
  isHighlight?: boolean | null;
}

export function DashboardCard({
  label,
  value,
  subtext,
  icon: Icon,
  isNegative = false,
  isHighlight = false,
}: DashboardCardProps) {
  return (
    <div
      className={`p-5 rounded-2xl border transition-all ${
        isHighlight
          ? "bg-emerald-950/20 border-emerald-500/20 shadow-lg shadow-emerald-950/10"
          : "bg-slate-900/40 border-slate-900"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          {label}
        </span>
        <Icon
          className={`h-4 w-4 ${isHighlight ? "text-emerald-400" : "text-slate-500"}`}
        />
      </div>

      <div className="mt-3">
        <p
          className={`text-xl font-black tracking-tight ${
            isNegative
              ? "text-rose-400"
              : isHighlight
                ? "text-emerald-400"
                : "text-white"
          }`}
        >
          {value}
        </p>
        <p className="text-[10px] text-slate-500 mt-1 font-medium">{subtext}</p>
      </div>
    </div>
  );
}
