"use client";

import React from "react";
import Link from "next/link";
import { FormProvider } from "react-hook-form";
import {
  Shield,
  Mail,
  Lock,
  User,
  Building,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { UserRole } from "@/context/AuthContext";

import dynamic from "next/dynamic";
import { useRegisterForm } from "../../../features/register/hooks/useRegisterForm";

const IndividualForm = dynamic(
  () =>
    import("../../../features/register/components/IndividualForm").then(
      (mod) => mod.IndividualForm,
    ),
  { ssr: false },
);

const BusinessForm = dynamic(
  () =>
    import("../../../features/register/components/BusinessForm").then(
      (mod) => mod.BusinessForm,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-40 bg-slate-50 border border-slate-200 rounded-2xl animate-pulse flex items-center justify-center text-xs text-slate-500">
        Učitavanje forme za pravna lica...
      </div>
    ),
  },
);

export default function RegisterForm() {
  const { methods, currentRole, onSubmit, isLoading, error } =
    useRegisterForm();

  const { register, setValue } = methods;

  return (
    <section className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10 my-10">
        <div className="text-center mb-6 space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-900 tracking-tight hover:border-slate-300 shadow-2xs transition-colors group"
          >
            <Shield className="h-4 w-4 text-emerald-600 group-hover:scale-110 transition-transform" />
            Leasewise<span className="text-emerald-600">Academy</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight pt-2 text-slate-900">
            Kreirajte investicioni nalog
          </h1>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-lg">
          <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200 rounded-xl mb-6 text-xs font-bold">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => setValue("role", UserRole.INDIVIDUAL)}
              className={`py-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
                currentRole === UserRole.INDIVIDUAL
                  ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <User className="h-3.5 w-3.5" /> Fizičko lice
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => setValue("role", UserRole.BUSINESS)}
              className={`py-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
                currentRole === UserRole.BUSINESS
                  ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building className="h-3.5 w-3.5" /> Pravno lice
            </button>
          </div>

          <FormProvider {...methods}>
            <form onSubmit={onSubmit} className="space-y-5">
              {error && (
                <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3 text-center">
                  {error}
                </div>
              )}

              {currentRole === UserRole.INDIVIDUAL ? (
                <IndividualForm isLoading={isLoading} />
              ) : (
                <BusinessForm isLoading={isLoading} />
              )}

              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-xs uppercase tracking-wider font-black text-emerald-700 border-b border-slate-200 pb-2">
                  2. Kredencijali
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <Input
                    label="Email adresa"
                    type="email"
                    required
                    icon={Mail}
                    placeholder="office@kompanija.rs"
                    disabled={isLoading}
                    {...register("email")}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Lozinka"
                      type="password"
                      required
                      icon={Lock}
                      placeholder="••••••••"
                      disabled={isLoading}
                      className="font-mono"
                      {...register("password")}
                    />
                    <Input
                      label="Potvrda lozinke"
                      type="password"
                      required
                      icon={Lock}
                      placeholder="••••••••"
                      disabled={isLoading}
                      className="font-mono"
                      {...register("confirmPassword")}
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 mt-4 flex items-center justify-center gap-2 text-sm bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-[0_4px_16px_rgba(16,185,129,0.2)]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Kreiranje...
                  </>
                ) : (
                  <>
                    <ArrowRight className="h-4 w-4" /> Pokreni Algoritam
                  </>
                )}
              </Button>
            </form>
          </FormProvider>
        </div>
      </div>
    </section>
  );
}
