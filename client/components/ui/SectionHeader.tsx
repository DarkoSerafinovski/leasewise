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
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-card border border-border text-xs font-bold text-muted-foreground`}
      >
        {icon && <span className="text-brand">{icon}</span>}
        {badge}
      </div>

      <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
        {title}
      </h2>

      <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
        {description}
      </p>
    </div>
  );
}
