"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  FileText,
  User2,
  Users,
  Gauge,
  Tags,
  Wrench,
  TrendingUp,
  PlusCircle,
  Landmark,
  WalletCards,
  GitCompare,
  PieChart,
} from "lucide-react";
import { useAuth, UserRole } from "@/context/AuthContext";

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const isAdmin = user?.role === UserRole.ADMIN;
  const isBusiness = user?.role === UserRole.BUSINESS;

  const getNavigationLinks = () => {
    if (isAdmin) {
      return [
        { name: "Pregled sistema", href: "/admin", icon: LayoutDashboard },

        { name: "Korisnici", href: "/admin/users", icon: Users },
        {
          name: "Dokumenti na čekanju",
          href: "/admin/pending-documents",
          icon: FileText,
        },
        {
          name: "Upravljanje dokumentima",
          href: "/admin/documents",
          icon: FileText,
        },
        {
          name: "Upravljanje nivoima rizika",
          href: "/admin/levels",
          icon: Gauge,
        },
        {
          name: "Karakteristike",
          href: "/admin/features",
          icon: Tags,
        },
        {
          name: "Tipovi održavanja",
          href: "/admin/maintenances",
          icon: Wrench,
        },
        {
          name: "Amortizacija i procena",
          href: "/admin/market",
          icon: TrendingUp,
        },
        {
          name: "Kreiranje imovine",
          href: "/admin/assets",
          icon: PlusCircle,
        },
        {
          name: "Finansijski proizvodi",
          href: "/admin/financial-products",
          icon: WalletCards,
        },
        {
          name: "Referentne stope",
          href: "/admin/index-rates",
          icon: TrendingUp,
        },
        {
          name: "Provajderi",
          href: "/admin/providers",
          icon: Landmark,
        },
        {
          name: "Tržišni instrumenti",
          href: "/admin/investments",
          icon: TrendingUp,
        },
        {
          name: "Tržišne korelacije",
          href: "/admin/correlations",
          icon: GitCompare,
        },
      ];
    }

    if (isBusiness) {
      return [
        { name: "Moj Profil", href: "/dashboard", icon: User },
        { name: "Dokumenta", href: "/dashboard/documents", icon: FileText },
        {
          name: "Investicioni profil",
          href: "/dashboard/investments-profile",
          icon: User2,
        },
        {
          name: "Portfoliji",
          href: "/dashboard/portfolios",
          icon: PieChart,
        },
        {
          name: "Tržišni instrumenti",
          href: "/dashboard/investments",
          icon: TrendingUp,
        },
        {
          name: "Tržišne korelacije",
          href: "/dashboard/correlations",
          icon: GitCompare,
        },
      ];
    }

    return [
      { name: "Moj Profil", href: "/dashboard", icon: User },
      { name: "Dokumenta", href: "/dashboard/documents", icon: FileText },
      {
        name: "Investicioni profil",
        href: "/dashboard/investments-profile",
        icon: User2,
      },
      {
        name: "Portfoliji",
        href: "/dashboard/portfolios",
        icon: PieChart,
      },
      {
        name: "Tržišni instrumenti",
        href: "/dashboard/investments",
        icon: TrendingUp,
      },
      {
        name: "Tržišne korelacije",
        href: "/dashboard/correlations",
        icon: GitCompare,
      },
    ];
  };

  const navigation = getNavigationLinks();

  return (
    <aside className="w-64 bg-white/90 border-r border-slate-200 backdrop-blur-md hidden md:flex flex-col fixed left-0 h-[calc(100vh-4rem)] top-16 z-20">
      <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
        <p className="px-3 text-[10px] uppercase font-black text-slate-500 tracking-widest mb-4">
          {isAdmin
            ? "Admin Kontrola"
            : isBusiness
              ? "Business Portal"
              : "Glavni Meni"}
        </p>

        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all group ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent"
              }`}
            >
              <Icon
                className={`h-4 w-4 transition-transform group-hover:scale-105 ${
                  isActive
                    ? "text-emerald-700"
                    : "text-slate-500 group-hover:text-slate-900"
                }`}
              />
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-200 text-[10px] font-medium text-slate-500 text-center flex-shrink-0">
        Leasewise Algoritam v1.0
      </div>
    </aside>
  );
}
