"use client";

import React, { useEffect } from "react";
import { useAuth, UserRole } from "@/context/AuthContext";
import { DashboardHeader } from "../components/DashboardHeader";
import ClientDashboardOverview from "../components/ClientDashboardOverview";
import { PortfolioGrowthChart } from "../components/PortfolioGrowthChart";
import { useProfile } from "@/features/profile/hooks/useProfile";

export default function DashboardView() {
  const { user } = useAuth();
  const { profile, loading, fetchProfile } = useProfile();

  useEffect(() => {
    fetchProfile();
  }, []);

  const isBusiness = user?.role === UserRole.BUSINESS;
  const userDisplayName = user?.name || "Korisnik";

  if (loading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <p className="text-xs text-slate-500 animate-pulse">
          Učitavanje podataka...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <DashboardHeader
        userDisplayName={userDisplayName}
        isBusiness={isBusiness}
      />

      {/* 2. Glavni overview (metrike, kartice i aktivni planovi) */}
      <ClientDashboardOverview />
      <PortfolioGrowthChart />
    </div>
  );
}
