"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import dashboard from "@/features/dashboard/components/dashboard.module.css";
import { getApiErrorMessage } from "@/lib/api-error";
import { AdminPage, LoadingBlock } from "../components/admin-ui";
import styles from "../components/admin-overview.module.css";
import { PlatformStage } from "../components/PlatformStage";
import { RatesPanel } from "../components/RatesPanel";
import { WaitingPanel } from "../components/WaitingPanel";
import { useAdminOverview } from "../hooks/useAdminOverview";

export default function AdminDashboardView() {
  const { analytics, users, vehicles, pending, partners, rates, profiles } =
    useAdminOverview();
  const error = [
    analytics,
    users,
    vehicles,
    pending,
    partners,
    rates,
    profiles,
  ].find((query) => query.error)?.error;

  const userTotal = users.data?.meta.total;
  const vehicleTotal = vehicles.data?.meta.total;
  const links = [
    {
      href: "/admin/users",
      title: "Korisnici",
      text:
        userTotal !== undefined && profiles.data !== undefined
          ? `Naloga: ${userTotal}. Upitnik o riziku popunilo: ${profiles.data}.`
          : "",
    },
    {
      href: "/admin/assets",
      title: "Dodajte vozilo",
      text:
        vehicleTotal !== undefined ? `Sada u katalogu: ${vehicleTotal}.` : "",
    },
    {
      href: "/admin/financial-products/create",
      title: "Dodajte ponudu",
      text: "Kredit ili lizing jedne kuće.",
    },
    {
      href: "/admin/partneri",
      title: "Pozovite partnera",
      text: partners.data ? `Otvorenih naloga: ${partners.data.length}.` : "",
    },
  ];

  return (
    <AdminPage
      title="Pregled"
      error={
        error && getApiErrorMessage(error, "Deo podataka nije moguće učitati.")
      }
    >
      {analytics.isPending && <LoadingBlock />}
      {analytics.data && <PlatformStage {...analytics.data} />}

      <div className={dashboard.panels}>
        {pending.data && (
          <WaitingPanel documents={pending.data} partners={partners.data} />
        )}
        {rates.data && <RatesPanel rates={rates.data} />}
      </div>

      <nav aria-label="Česti poslovi" className={styles.links}>
        {links.map(({ href, title, text }) => (
          <Link key={href} href={href} className={dashboard.step}>
            <span className="flex items-center justify-between gap-4 text-xl font-extrabold tracking-tight">
              {title}
              <ArrowRight className="h-6 w-6 shrink-0" aria-hidden />
            </span>
            <span className="mt-1 block text-subtle">{text}</span>
          </Link>
        ))}
      </nav>
    </AdminPage>
  );
}
