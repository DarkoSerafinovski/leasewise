import React from "react";
import {
  PieChart,
  TrendingUp,
  Award,
  Layers,
  Calendar,
  ShieldAlert,
} from "lucide-react";
import { UserDetail } from "../types/Users";

interface UserInvestmentTabProps {
  user: UserDetail | null;
}

export function UserInvestmentTab({ user }: UserInvestmentTabProps) {
  if (!user || !user.investmentProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-600">
        <PieChart className="w-8 h-8 text-slate-400" />
        <p className="text-xs font-medium">
          Korisnik nema kreiran investicioni profil.
        </p>
      </div>
    );
  }

  const profile = user.investmentProfile;

  return (
    <div className="space-y-6 text-slate-900">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-600" />
                Tolerancija na rizik
              </h3>
              {profile.risk_tolerance?.max_risk_score !== undefined && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200">
                  <ShieldAlert className="w-3 h-3" />
                  Maks. skor: {profile.risk_tolerance.max_risk_score}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-lg font-bold text-slate-900 tracking-wide block">
                {profile.risk_tolerance?.name ||
                  `Nivo ${profile.risk_tolerance_id}`}
              </span>
              {profile.risk_tolerance?.description && (
                <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                  {profile.risk_tolerance.description}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
            - Skor rizika definiše maksimalni prag izloženosti volatilnosti
            tržišta.
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600" />
                Investiciono iskustvo
              </h3>
              {profile.experience_level?.access_level !== undefined && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                  Pristup: Nivo {profile.experience_level.access_level}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-lg font-bold text-slate-900 tracking-wide block">
                {profile.experience_level?.name ||
                  `Nivo ${profile.experience_level_id}`}
              </span>
              <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                Korisnikovo procenjeno predznanje i iskustvo u trgovanju i
                upravljanju finansijskom imovinom.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
            - Pristupni nivo utiče na dostupne finansijske instrumente.
          </div>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-600" />
          Preferirane klase imovine
        </h3>

        {profile.preferred_asset_classes &&
        profile.preferred_asset_classes.length > 0 ? (
          <div className="flex flex-wrap gap-2.5">
            {profile.preferred_asset_classes.map((asset, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200 shadow-2xs"
              >
                {asset}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">
            Nema izabranih klasa imovine.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-600 px-1 pt-2">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          Poslednje testiranje profila:{" "}
          <span className="text-slate-900 font-semibold">
            {profile.last_test_date
              ? new Date(profile.last_test_date).toLocaleDateString("sr-RS", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "/"}
          </span>
        </span>
      </div>
    </div>
  );
}
