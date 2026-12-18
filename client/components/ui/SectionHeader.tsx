import React, { ReactNode } from "react";

interface SectionHeaderProps {
  badge: string;
  title: string | ReactNode;
  description: string;
  centered?: boolean;
  icon?: ReactNode;
}

export function SectionHeader({
  badge,
  title,
  description,
  centered = false,
  icon,
}: SectionHeaderProps) {
  return (
    <div
      className={`max-w-3xl mb-12 space-y-4 ${
        centered ? "mx-auto text-center" : "text-left"
      }`}
    >
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-bold uppercase tracking-widest text-slate-400`}
      >
        {icon && <span className="text-emerald-400">{icon}</span>}
        {badge}
      </div>

      <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
        {title}
      </h2>

      <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
        {description}
      </p>
    </div>
  );
}
