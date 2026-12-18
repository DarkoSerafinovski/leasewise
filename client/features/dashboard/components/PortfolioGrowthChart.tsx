"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TrendingUp, Info } from "lucide-react";

// Mock podaci koji upoređuju klasični scenario i Leasewise model kroz mesece/godine
const chartData = [
  { month: "Mec 0", classic: 145000, leasewise: 145000 },
  { month: "Mec 12", classic: 132000, leasewise: 158400 },
  { month: "Mec 24", classic: 119000, tco: 173500, leasewise: 173500 },
  { month: "Mec 36", classic: 106000, leasewise: 190200 },
  { month: "Mec 48", classic: 93000, leasewise: 208800 },
  { month: "Mec 60", classic: 80000, leasewise: 229500 },
];

export function PortfolioGrowthChart() {
  const [activeTab, setActiveTab] = useState<"value" | "comparison">(
    "comparison",
  );

  return (
    <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden">
      {/* Zaglavlje kartice sa prebacivanjem pogleda */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white">
              Analiza rasta kapitala (TCO vs. Leasewise)
            </h2>
            <span className="p-1 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Prikaz očuvanja likvidnosti i rasta investicionog fonda u odnosu na
            klasičnu kupovinu za keš.
          </p>
        </div>

        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab("comparison")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === "comparison"
                ? "bg-slate-800 text-emerald-400 shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Uporedni model
          </button>
          <button
            onClick={() => setActiveTab("value")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === "value"
                ? "bg-slate-800 text-teal-400 shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Samo Leasewise
          </button>
        </div>
      </div>

      {/* Grafikon */}
      <div className="h-[280px] w-full pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorLeasewise" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorClassic" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#64748b" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#64748b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k €`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#020617",
                borderColor: "#1e293b",
                borderRadius: "1rem",
                fontSize: "12px",
                color: "#f8fafc",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)",
              }}
              formatter={(value: unknown) => {
                const numericValue =
                  typeof value === "number" || typeof value === "string"
                    ? Number(value)
                    : 0;
                return [
                  `${!isNaN(numericValue) ? numericValue.toLocaleString() : 0} €`,
                  "",
                ];
              }}
            />

            {activeTab === "comparison" && (
              <Area
                type="monotone"
                dataKey="classic"
                name="Klasični model (Keš)"
                stroke="#64748b"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorClassic)"
              />
            )}

            <Area
              type="monotone"
              dataKey="leasewise"
              name="Leasewise (Arbitraža)"
              stroke="#10b981"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorLeasewise)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Donja info traka */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            Model pretpostavlja prosečan godišnji prinos fonda od **10%** i
            amortizaciju imovine od **7%** godišnje.
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-semibold shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-slate-300">Leasewise</span>
          </div>
          {activeTab === "comparison" && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
              <span className="text-slate-400">Klasični keš</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
