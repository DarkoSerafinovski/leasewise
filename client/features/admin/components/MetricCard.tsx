import React from "react";
import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  href?: string;
  loading?: boolean;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  description,
  href,
  loading = false,
  trend,
}: MetricCardProps) {
  const content = (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all duration-300 ${href ? "hover:-translate-y-1 cursor-pointer" : ""}`}
    >
      {/* Svetlosna linija na vrhu kartice koja svetli pri hoveru */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-600/0 to-transparent group-hover:via-blue-600 transition-all duration-500" />

      {/* Pozadinski sjaj */}
      <div className="absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-blue-600/5 group-hover:bg-blue-600/10 blur-2xl transition-all duration-500 pointer-events-none" />

      <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
        {/* Gornji red: Ikonica i opcioni trend / badge */}
        <div className="flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-blue-600 border border-slate-200 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300 shadow-2xs">
            <Icon className="h-5 w-5" />
          </div>

          {trend && !loading && (
            <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {trend.value}
            </span>
          )}

          {href && !trend && (
            <div className="h-8 w-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:text-white group-hover:bg-blue-600 group-hover:border-blue-600 transition-all duration-300">
              <svg
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Središnji deo: Naslov i vrednost */}
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {title}
          </p>
          <div className="flex items-baseline space-x-2">
            {loading ? (
              <div className="h-9 w-24 bg-slate-200 animate-pulse rounded-lg my-1" />
            ) : (
              <span className="text-3xl font-black tracking-tight text-slate-900">
                {value}
              </span>
            )}
          </div>
        </div>

        {description && (
          <div className="pt-3 border-t border-slate-100">
            <p className="mt-2 text-xs text-slate-600 font-medium">
              {description}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-2xl"
      >
        {content}
      </Link>
    );
  }

  return content;
}
