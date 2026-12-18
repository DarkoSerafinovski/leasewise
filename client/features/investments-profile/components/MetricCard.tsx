import React from "react";

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  bgColor: string;
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  iconColor,
  bgColor,
}: MetricCardProps) {
  return (
    <div className="bg-slate-900/30 border border-slate-900 rounded-xl p-4 flex items-center gap-4">
      <div className={`p-2.5 rounded-lg ${bgColor} ${iconColor} shrink-0`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
          {title}
        </p>
        <p className="text-sm font-black text-slate-200">{value}</p>
      </div>
    </div>
  );
}
