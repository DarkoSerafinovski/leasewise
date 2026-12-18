"use client";

import React, { useEffect } from "react";
import { useUsers } from "../../../features/admin/hooks/useUsers";
import { usePendingDocuments } from "../../../features/admin/hooks/usePendingDocuments";
import { useInvestmentStats } from "../../../features/admin/hooks/useInvestmentStats";
import { MetricsGrid } from "../../../features/admin/components/MetricGrid";
import { QuickActions } from "../../../features/admin/components/QuickActions";

export default function AdminDashboardView() {
  const { totalUsers, fetchUsers, loading: usersLoading } = useUsers();
  const {
    pendingCount,
    fetchPendingDocuments,
    loading: docsLoading,
  } = usePendingDocuments();
  const {
    investmentCount,
    fetchInvestmentStats,
    getPercentage,
    loading: investmentLoading,
  } = useInvestmentStats();

  useEffect(() => {
    fetchUsers(1, 1);
  }, []);

  useEffect(() => {
    fetchInvestmentStats();
  }, []);

  useEffect(() => {
    fetchPendingDocuments();
  }, []);

  const investmentPercentage = getPercentage(totalUsers);
  const isLoading = usersLoading || docsLoading || investmentLoading;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-10 max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-black tracking-tight text-slate-900">
                Admin Dashboard
              </h1>
            </div>
            <p className="text-sm text-slate-600 font-medium">
              Dobrodošli nazad. Pregled ključnih metrika i aktivnosti na
              platformi u realnom vremenu.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold shadow-xs flex items-center space-x-2">
              <span className="h-2 w-2 mr-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Sistem operativan</span>
            </div>
          </div>
        </div>

        {/* Grid sa metrikama */}
        <MetricsGrid
          totalUsers={totalUsers}
          pendingCount={pendingCount}
          investmentCount={investmentCount}
          investmentPercentage={investmentPercentage}
          loading={isLoading}
        />

        <QuickActions pendingCount={pendingCount} />

        {/* Sekcija za buduće komponente (tabela aktivnosti, grafici, itd.) */}
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-slate-500 shadow-xs">
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">
            Uskoro na ovoj sekciji
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Tabela nedavnih aktivnosti i analitički grafici
          </p>
        </div>
      </div>
    </div>
  );
}
