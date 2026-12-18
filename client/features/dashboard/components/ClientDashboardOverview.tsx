"use client";

import React from "react";
import {
  Car,
  Home,
  TrendingUp,
  Wallet,
  ShieldCheck,
  Plus,
  ArrowUpRight,
  FileText,
  Activity,
} from "lucide-react";
import { StatCard } from "./StatCard";

interface ActivePlan {
  id: string;
  type: "vehicle" | "property";
  title: string;
  subtitle: string;
  assetValue: string;
  coverage: number;
  strategy: string;
  monthlyReturn: string;
  monthlyRate: string;
}

export default function ClientDashboardOverview() {
  // Mock podaci za ulogovanog klijenta
  const activePlans: ActivePlan[] = [
    {
      id: "plan-1",
      type: "vehicle",
      title: "Porsche 911 Carrera GTS",
      subtitle: "Lizing na 60 meseci • S&P 500 Strategy",
      assetValue: "145.000 €",
      coverage: 104,
      strategy: "Agresivna (12%)",
      monthlyReturn: "+1.380 €",
      monthlyRate: "-1.320 €",
    },
    {
      id: "plan-2",
      type: "property",
      title: "Dvosoban Stan, Novi Beograd",
      subtitle: "Lizing na 180 meseci • Corporate Bonds",
      assetValue: "195.000 €",
      coverage: 82,
      strategy: "Balansirana (8%)",
      monthlyReturn: "+860 €",
      monthlyRate: "-1.050 €",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Pozdravna poruka i brze akcije */}

      {/* Grid sa ključnim metrikama (Top Stats) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Ukupna imovina"
          value="340.000 €"
          subtitle="2 aktivna lizing ugovora"
          icon={<Wallet className="h-4 w-4 text-emerald-400" />}
        />

        <StatCard
          title="Investicioni fond"
          value="272.000 €"
          subtitle="Generiše ~2.240 €/mo"
          icon={<TrendingUp className="h-4 w-4 text-teal-400" />}
          subtitleClassName="text-emerald-400 font-semibold"
        />

        <StatCard
          title="Mesečni bilans"
          value="+130 €"
          subtitle="Prinosi premašuju rate"
          icon={<Activity className="h-4 w-4 text-emerald-400" />}
          valueClassName="text-emerald-400"
        />

        <StatCard
          title="Prosečna pokrivenost"
          value="93%"
          subtitle="Stabilan nivo sigurnosti"
          icon={<ShieldCheck className="h-4 w-4 text-teal-400" />}
          valueClassName="text-teal-400"
        />
      </div>
      {/* Sekcija sa aktivnim planovima */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">Vaši aktivni planovi</h2>
          <a
            href="/portal/plans"
            className="text-xs text-emerald-400 hover:underline font-semibold"
          >
            Vidi sve &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activePlans.map((plan) => (
            <div
              key={plan.id}
              className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5 lg:p-6 hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between group backdrop-blur-xs"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-slate-400">
                      {plan.type === "vehicle" ? (
                        <Car className="h-5 w-5" />
                      ) : (
                        <Home className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-white group-hover:text-emerald-400 transition-colors flex items-center gap-1">
                        {plan.title}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-all text-slate-500" />
                      </h3>
                      <p className="text-xs text-slate-500">{plan.subtitle}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-lg font-black font-mono ${plan.coverage >= 100 ? "text-teal-400" : "text-emerald-400"}`}
                    >
                      {plan.coverage}%
                    </div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">
                      Pokrivenost
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-3 my-4 flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">
                    Vrednost imovine:
                  </span>
                  <span className="text-white font-bold font-mono">
                    {plan.assetValue}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-900 pt-4 mt-2 flex justify-between items-center text-xs">
                <div className="grid grid-cols-2 gap-4 text-[11px]">
                  <div>
                    <span className="text-slate-500 block text-[9px] uppercase font-bold tracking-wider">
                      Mesečna rata
                    </span>
                    <span className="font-bold text-slate-300">
                      {plan.monthlyRate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[9px] uppercase font-bold tracking-wider">
                      Prinos fonda
                    </span>
                    <span className="font-bold text-emerald-400">
                      {plan.monthlyReturn}
                    </span>
                  </div>
                </div>

                <a
                  href={`/portal/plans/${plan.id}`}
                  className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-lg text-xs font-semibold transition-colors"
                >
                  Upravljaj
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
