import React from "react";
import { MetricCard } from "./MetricCard";
import { Users, FileText, TrendingUp, LucideIcon } from "lucide-react";

interface MetricsGridProps {
  totalUsers: number;
  pendingCount: number;
  investmentCount: number;
  investmentPercentage: number;
  loading?: boolean;
}

export function MetricsGrid({
  totalUsers,
  pendingCount,
  investmentCount,
  investmentPercentage,
  loading = false,
}: MetricsGridProps) {
  return (
    <section className="mb-12 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Ukupno korisnika"
          value={totalUsers}
          icon={Users as LucideIcon}
          description="Aktivni registrovani nalozi na platformi"
          loading={loading}
        />
        <MetricCard
          title="Dokumenti na čekanju"
          value={pendingCount}
          icon={FileText as LucideIcon}
          description="Zahtevi za verifikaciju identiteta"
          href="/admin/pending-documents"
          loading={loading}
        />
        <MetricCard
          title="Investicioni profili"
          value={investmentCount}
          icon={TrendingUp as LucideIcon}
          description="Korisnici sa uspešno kreiranim profilom"
          trend={{
            value: `${investmentPercentage}% ukupno`,
            isPositive: true,
          }}
          loading={loading}
        />
      </div>
    </section>
  );
}
