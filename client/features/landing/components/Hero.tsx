import React from "react";
import { ArrowRight, ShieldCheck, Zap } from "lucide-react";
import MiniCalculator from "./MiniCalculator";
import { Button } from "@/components/ui/Button";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-24 pb-20 lg:pt-32 lg:pb-28 bg-slate-50 text-slate-900">
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-96 h-96 bg-emerald-500/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left lg:-mt-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-emerald-700 shadow-xs">
              <span>Nova era upravljanja kapitalom</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-slate-900">
              Neka vaše investicije <br className="hidden sm:inline" />
              <span className="bg-clip-text text-transparent bg-linear-to-r from-emerald-600 via-teal-600 to-emerald-700">
                otplate vaš lizing.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Leasewise menja pravila igre. Ne računamo samo skrivene troškove
              vozila i nekretnina. Naš napredni algoritam kreira personalizovani
              plan koji upošljava vaš preostali kapital, generišući prinose koji
              direktno pokrivaju mesečne rate.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end relative">
            <div className="absolute inset-0 bg-emerald-500/10 rounded-3xl blur-2xl pointer-events-none" />
            <MiniCalculator />
          </div>
        </div>
      </div>
    </section>
  );
}
