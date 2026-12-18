import React from "react";
import {
  ShieldCheck,
  TrendingUp,
  Layers,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Zap,
  Award,
} from "lucide-react";
import { InvestmentProfile } from "../types/investment-profile";

interface InvestmentProfileCardProps {
  profile: InvestmentProfile;
  onEditClick: () => void;
}

export const InvestmentProfileCard: React.FC<InvestmentProfileCardProps> = ({
  profile,
  onEditClick,
}) => {
  const formattedDate = profile.last_test_date
    ? new Date(profile.last_test_date).toLocaleDateString("sr-RS", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Nije definisano";

  return (
    <div className="max-w-3xl mx-auto bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-800/80 overflow-hidden relative group">
      Dekorativni pozadinski glow efekat
      <div className="absolute -top-32 -right-32 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-500/25 transition-all duration-700" />
      <div className="absolute -bottom-32 -left-32 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none transition-all duration-700" />
      Gornji Header / Status bar
      <div className="relative z-10 p-6 sm:p-8 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/20 text-white">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Investicioni Profil
              </h2>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Aktivan
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm flex items-center gap-1.5 mt-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-500" /> Poslednja
              procena: <span className="text-slate-300">{formattedDate}</span>
            </p>
          </div>
        </div>

        <button
          onClick={onEditClick}
          className="group/btn relative inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-750 text-white font-semibold text-sm rounded-xl border border-slate-700/80 shadow-lg hover:border-blue-500/50 transition-all duration-300 active:scale-95"
        >
          <Sparkles className="w-4 h-4 text-blue-400 group-hover/btn:rotate-12 transition-transform" />
          <span>Izmeni profil</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
        </button>
      </div>
      Glavni sadržaj sa metrikama
      <div className="relative z-10 p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          Rizik Kartica
          <div className="relative p-6 bg-slate-800/40 hover:bg-slate-800/70 rounded-2xl border border-slate-700/50 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                    <Zap className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Nivo rizika
                  </span>
                </div>
                <span className="text-xs px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full font-bold">
                  Score: {profile.risk_tolerance.max_risk_score}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 tracking-wide">
                {profile.risk_tolerance.name}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed font-normal">
                {profile.risk_tolerance.description}
              </p>
            </div>
          </div>
          Iskustvo Kartica
          <div className="relative p-6 bg-slate-800/40 hover:bg-slate-800/70 rounded-2xl border border-slate-700/50 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Nivo iskustva
                  </span>
                </div>
                <span className="text-xs px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full font-bold flex items-center gap-1">
                  <Award className="w-3 h-3" /> Lvl{" "}
                  {profile.experience_level.access_level}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 tracking-wide">
                {profile.experience_level.name}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed font-normal">
                Omogućava prilagođen pristup instrumentima i funkcijama
                platforme u skladu sa vašim znanjem.
              </p>
            </div>
          </div>
        </div>

        {/* Klase imovine sekcija */}
        <div className="pt-2">
          <div className="flex items-center gap-2 mb-3.5">
            <Layers className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Preferirane klase imovine
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {profile.preferred_asset_classes &&
            profile.preferred_asset_classes.length > 0 ? (
              profile.preferred_asset_classes.map((asset, index) => (
                <div
                  key={index}
                  className="group/tag relative px-4 py-2 bg-slate-800/80 hover:bg-blue-600/20 text-slate-200 hover:text-blue-300 rounded-xl text-sm font-medium border border-slate-700/80 hover:border-blue-500/40 transition-all duration-200 shadow-sm flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400/80 group-hover/tag:bg-blue-400" />
                  {asset}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 italic">
                Niste izabrali željene klase imovine.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
