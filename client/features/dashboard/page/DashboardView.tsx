"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import { ConfirmEmailNote } from "@/features/account-links/components/ConfirmEmailNote";
import { RiskProfileNote } from "@/features/investments-portfolio/components/RiskProfileNote";
import { NotificationNote } from "@/features/financing/components/NotificationNote";
import { BudgetPanel } from "../components/BudgetPanel";
import { FirstSimulation } from "../components/FirstSimulation";
import { NextSteps } from "../components/NextSteps";
import { PortfolioPanel } from "../components/PortfolioPanel";
import { SimulationStage } from "../components/SimulationStage";
import styles from "../components/dashboard.module.css";
import { useDashboardData } from "../hooks/useDashboardData";
import { activePortfolio } from "../utils/dashboard-metrics";

/** Prva strana posle prijave. Izabrano vozilo menja i scenu i račun ispod nje. */
export default function DashboardView() {
  const { user } = useAuth();
  const { simulations, ...account } = useDashboardData();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const items = simulations.data?.data ?? [];
  const selected = items.find(({ id }) => id === selectedId) ?? items[0];

  const error =
    simulations.error ??
    account.profile.error ??
    account.portfolios.error ??
    account.documents.error ??
    account.documentTypes.error;

  return (
    <div className="space-y-8 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          {user?.name ? `Zdravo, ${user.name}` : "Vaš pregled"}
        </h1>
        {items.length > 0 && (
          <Link
            href="/assets"
            className="inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
          >
            Nova simulacija
          </Link>
        )}
      </div>

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(error, "Deo podataka nije moguće učitati.")}
        </p>
      )}

      <NotificationNote />

      {simulations.isPending && (
        <div className="min-h-96 animate-pulse bg-muted motion-reduce:animate-none" />
      )}
      {simulations.data &&
        (selected ? (
          <SimulationStage
            simulations={items}
            selected={selected}
            onSelect={setSelectedId}
            total={simulations.data.meta.total}
          />
        ) : (
          <FirstSimulation />
        ))}

      <div className={styles.panels}>
        {account.profile.data && (
          <BudgetPanel profile={account.profile.data} simulation={selected} />
        )}
        {account.portfolios.data && (
          <PortfolioPanel
            portfolio={activePortfolio(account.portfolios.data)}
          />
        )}
      </div>

      <RiskProfileNote onlyRenewal />
      <ConfirmEmailNote />
      <NextSteps
        documents={account.documents.data}
        documentTypes={account.documentTypes.data}
      />
    </div>
  );
}
