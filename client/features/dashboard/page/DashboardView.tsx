"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import { ConfirmEmailNote } from "@/features/account-links/components/ConfirmEmailNote";
import { RiskProfileNote } from "@/features/investments-portfolio/components/RiskProfileNote";
import { NotificationNote } from "@/features/financing/components/NotificationNote";
import { AccountFacts } from "../components/AccountFacts";
import {
  FirstSimulation,
  LatestSimulation,
} from "../components/LatestSimulation";
import { SimulationsVsCash } from "../components/SimulationsVsCash";
import { useDashboardData } from "../hooks/useDashboardData";

/** Prva strana posle prijave: poslednja simulacija, stanje naloga i poređenje. */
export default function DashboardView() {
  const { user } = useAuth();
  const { simulations, ...account } = useDashboardData();
  const items = simulations.data?.data ?? [];

  const error =
    simulations.error ??
    account.profile.error ??
    account.portfolios.error ??
    account.documents.error ??
    account.documentTypes.error;

  return (
    <div className="space-y-10 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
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
        <div className="min-h-72 animate-pulse bg-muted motion-reduce:animate-none" />
      )}
      {simulations.data &&
        (items.length > 0 ? (
          <LatestSimulation simulation={items[0]} />
        ) : (
          <FirstSimulation />
        ))}

      <ConfirmEmailNote />
      <RiskProfileNote onlyRenewal />
      <AccountFacts {...account} />

      {items.length > 1 && (
        <SimulationsVsCash
          simulations={items}
          total={simulations.data?.meta.total ?? items.length}
        />
      )}
    </div>
  );
}
