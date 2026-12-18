import React from "react";
import {
  Building2,
  Layers,
  FolderLock,
  SlidersHorizontal,
  Sparkles,
  FileDown,
  ShieldCheck,
  ArrowRight,
  Info,
} from "lucide-react";

interface Step {
  id: number;
  title: string;
  description: string;
  icon: React.ElementType;
  tag: string;
}

const steps: Step[] = [
  {
    id: 1,
    title: "Katalog Imovine",
    description:
      "Izaberi željeno vozilo ili nekretninu u katalogu i otvori stranicu sa detaljima imovine.",
    icon: Building2,
    tag: "Korak 1",
  },
  {
    id: 2,
    title: "Načini Finansiranja",
    description:
      "Klikom na 'Načini finansiranja' pregledaj sve finansijske proizvode prilagođene toj imovini.",
    icon: Layers,
    tag: "Korak 2",
  },
  {
    id: 3,
    title: "Izbor Portfolija",
    description:
      "Izaberi odgovarajući finansijski proizvod, a zatim odaberi portfolio u kom želiš kreirati simulaciju.",
    icon: FolderLock,
    tag: "Korak 3",
  },
  {
    id: 4,
    title: "Podešavanje Parametara",
    description:
      "U modalu podesi procenat učešća, period otplate (mesece), Self-Funding opciju i Buffer obnavljanja.",
    icon: SlidersHorizontal,
    tag: "Korak 4",
  },
  {
    id: 5,
    title: "Rezultati i Čuvanje",
    description:
      "Pregledaj kompletan proračun i sačuvaj simulaciju jednim klikom radi kasnijeg praćenja.",
    icon: Sparkles,
    tag: "Korak 5",
  },
  {
    id: 6,
    title: "Export & AI Analiza",
    description:
      "Na stranici 'Moje simulacije' preuzmi zvanični PDF ili pokreni detaljnu AI analizu celokupnog plana.",
    icon: FileDown,
    tag: "Korak 6",
  },
];

export default function SimulationGuide() {
  return (
    <section className="w-full py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 text-slate-900 rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden">
      {/* Ambijentalni Glow Efekti */}

      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        {/* Zaglavlje */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Vodič kroz proces
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Kako funkcioniše kreiranje simulacije?
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Kroz samo nekoliko jednostavnih koraka dođi do precizne kalkulacije
            i pametne AI analize finansiranja.
          </p>
        </div>

        {/* Grid sa 6 koraka */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.id}
                className="group relative flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 group-hover:scale-105 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-emerald-600 transition-colors">
                      0{step.id}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-emerald-700 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{step.tag}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/40 group-hover:bg-emerald-500" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Edukativna kartica za Self-Funding i Buffer */}
        <div className="bg-white border border-emerald-200 rounded-xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0 hidden sm:block">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div className="space-y-4 w-full">
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-emerald-600 sm:hidden" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Razumevanje naprednih parametara u modalu
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Self Funding Objašnjenje */}
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200/80 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Šta je Self-Funding (Samofinansiranje)?</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Kada aktiviraš{" "}
                    <strong className="text-slate-900">Self-Funding</strong>,
                    simulacija računa da otplatu rata finansiraš direktno iz
                    prinosa ili dividendi koje ostvaruje tvoj izabrani portfolio
                    investicija, umesto iz redovnih novčanih priliva.
                  </p>
                </div>

                {/* Buffer Objašnjenje */}
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200/80 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Šta je Buffer i meseci obnavljanja?</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <strong className="text-slate-900">
                      Buffer (Bezbednosni fond)
                    </strong>{" "}
                    predstavlja rezervu sredstava koja služi kao zaštita u
                    slučaju tržišnih padova. Unosom{" "}
                    <strong className="text-slate-900">
                      meseci obnavljanja
                    </strong>{" "}
                    definišeš na koliko meseci se ovaj fond automatski dopunjava
                    iz novih prihoda/prinosa.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
