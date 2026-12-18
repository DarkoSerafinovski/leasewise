"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuth, UserRole } from "@/context/AuthContext";
import { LogOut, LayoutDashboard, Calculator } from "lucide-react";
import { useLogout } from "@/features/auth/hooks/useLogout";

const emptySubscribe = () => () => {};

export default function Navbar() {
  const { isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const { handleLogout, isLoggingOut } = useLogout();

  // Rute za obične korisnike
  const userRoutes = [
    { label: "Katalog", href: "/assets" },
    { label: "Moje Simulacije", href: "/simulations" },
  ];

  // Rute za admine (po potrebi se ovde lako dodaju nove)
  const adminRoutes = [{ label: "Katalog", href: "/assets" }];

  const activeRoutes = isAdmin ? adminRoutes : userRoutes;
  const dashboardHref = isAdmin ? "/admin" : "/dashboard";

  return (
    <nav className="border-b border-slate-200 bg-white/85 backdrop-blur-md sticky top-0 z-50 w-full text-slate-900 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Glavna Navigacija */}
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900 group"
            >
              <span>
                Lease<span className="text-emerald-600">wise</span>
              </span>
            </Link>

            {/* Linkovi u zavsnosti od uloge */}
            {isMounted && isAuthenticated && (
              <div className="hidden md:flex items-center gap-6">
                {activeRoutes.map((route) => (
                  <Link
                    key={route.href}
                    href={route.href}
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <span>{route.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Desna strana - User Profile / Auth Action */}
          <div className="flex items-center gap-4">
            {isMounted && (
              <>
                {isAuthenticated ? (
                  <div className="flex items-center gap-3 sm:gap-4">
                    {/* Badge za ime / email */}
                    <span className="hidden sm:inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 border border-slate-200 text-slate-700">
                      {isAdmin ? user?.email : user?.name || user?.email}
                    </span>

                    {/* Dashboard dugme */}
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all shadow-2xs"
                    >
                      <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                      <span className="hidden sm:inline">
                        {isAdmin ? "Admin Panel" : "Dashboard"}
                      </span>
                    </Link>

                    {/* Odjava */}
                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="p-2 text-slate-500 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-all disabled:opacity-50"
                      title="Odjavi se"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/login"
                      className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      Prijava
                    </Link>
                    <Link
                      href="/register"
                      className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 shadow-xs transition-all"
                    >
                      Registracija
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
