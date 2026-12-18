"use client";

import Link from "next/link";
import { Shield, Mail, Lock, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useLoginForm } from "@/features/login/hooks/useLoginForm";

export default function LoginForm() {
  const { register, onSubmit, isLoading, error } = useLoginForm();

  return (
    <section className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-900 tracking-tight hover:border-slate-300 shadow-2xs transition-colors group"
          >
            <Shield className="h-4 w-4 text-emerald-600 group-hover:scale-110 transition-transform" />
            Leasewise<span className="text-emerald-600">Academy</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight pt-2 text-slate-900">
            Dobrodošli nazad
          </h1>
          <p className="text-xs text-slate-600">
            Pristupite vašim simulacijama i portfolio strategijama
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-lg">
          <form onSubmit={onSubmit} className="space-y-5">
            {error && (
              <div className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                {error}
              </div>
            )}

            <Input
              label="Email adresa"
              type="email"
              icon={Mail}
              required
              placeholder="ime@kompanija.com"
              disabled={isLoading}
              {...register("email")}
            />

            <div className="space-y-1.5">
              <div className="flex justify-between items-center -mb-1.5">
                <label
                  htmlFor="login-password"
                  className="text-[11px] uppercase font-bold text-slate-600 tracking-wider"
                >
                  Lozinka
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-slate-500 hover:text-emerald-600 transition-colors font-medium"
                >
                  Zaboravili ste lozinku?
                </Link>
              </div>
              <Input
                label=""
                id="login-password"
                type="password"
                icon={Lock}
                required
                placeholder="••••••••"
                disabled={isLoading}
                className="font-mono"
                {...register("password")}
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              variant="primary"
              className="w-full py-3 mt-2 flex items-center justify-center gap-2 text-sm bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border-none text-white font-bold shadow-[0_4px_16px_rgba(16,185,129,0.2)]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Povezivanje...
                </>
              ) : (
                <>
                  Pristupi Akademiji
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </div>

        <p className="text-center mt-6 text-xs text-slate-600 font-medium">
          Nemate nalog?{" "}
          <Link
            href="/register"
            className="text-emerald-700 hover:text-emerald-600 font-bold underline underline-offset-4 transition-colors"
          >
            Kreirajte profil besplatno
          </Link>
        </p>
      </div>
    </section>
  );
}
