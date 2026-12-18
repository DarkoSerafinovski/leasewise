import React from "react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  valueClassName?: string;
  subtitleClassName?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  valueClassName = "text-white",
  subtitleClassName = "text-slate-500",
}: StatCardProps) {
  return (
    <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-md relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      <div className="flex justify-between items-start mb-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-300">
          {icon}
        </div>
      </div>
      <div className={`text-2xl font-black font-mono ${valueClassName}`}>
        {value}
      </div>
      <p className={`text-[11px] mt-1 ${subtitleClassName}`}>{subtitle}</p>
    </div>
  );
}
