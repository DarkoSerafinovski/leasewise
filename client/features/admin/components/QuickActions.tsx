import React from "react";
import Link from "next/link";
import { FileText, PlusCircle, ShieldAlert, ArrowRight } from "lucide-react";

interface QuickActionsProps {
  pendingCount: number;
}

export function QuickActions({ pendingCount }: QuickActionsProps) {
  const actions = [
    {
      title: "Dokumenti na čekanju",
      description: "Pregled i odobravanje verifikacija",
      count: pendingCount,
      icon: FileText,
      href: "/admin/pending-documents",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
      borderColor: "hover:border-amber-300",
      iconBg:
        "group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600",
    },
    {
      title: "Dodaj novi tip dokumenta",
      description: "Konfiguracija novih zahteva sistema",
      icon: PlusCircle,
      href: "/admin/documents",
      borderColor: "hover:border-blue-300",
      iconBg:
        "group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600",
    },
    {
      title: "Upravljaj nivoima rizika",
      description: "Podešavanje parametara i procene",
      icon: ShieldAlert,
      href: "/admin/levels",
      borderColor: "hover:border-indigo-300",
      iconBg:
        "group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600",
    },
  ];

  return (
    <section className="mb-12 space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="space-y-1">
          <h2 className="text-xl font-black tracking-tight text-slate-900">
            Brze akcije
          </h2>
          <p className="text-xs text-slate-600 font-medium">
            Prečice za najčešće radnje administratora radi brže navigacije.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <Link
              key={idx}
              href={action.href}
              className={`group relative overflow-hidden rounded-3xl bg-white p-6 border border-slate-200 ${action.borderColor} shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between`}
            >
              {/* Svetlosni efekat u pozadini na hover */}
              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-blue-500/5 group-hover:bg-blue-500/10 blur-2xl transition-all duration-500 pointer-events-none" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-700 border border-slate-200 transition-all duration-300 shadow-2xs ${action.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  {action.count !== undefined && action.count > 0 && (
                    <span
                      className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${action.badgeColor} animate-pulse`}
                    >
                      {action.count} čeka odobrenje
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    {action.description}
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                <span>Izvrši akciju</span>
                <div className="h-7 w-7 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white group-hover:translate-x-1 transition-all">
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
