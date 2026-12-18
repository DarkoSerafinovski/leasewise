import React from "react";
import {
  User,
  Building2,
  Mail,
  Shield,
  CheckCircle2,
  XCircle,
  Calendar,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { UserDetail } from "../types/Users";

interface UserGeneralTabProps {
  user: UserDetail | null;
  toggleUserStatus?: (userId: string) => void;
}

export function UserGeneralTab({
  user,
  toggleUserStatus,
}: UserGeneralTabProps) {
  if (!user) return null;

  const isBusiness = user.role === "business";

  return (
    <div className="space-y-6 text-slate-900">
      {/* Osnovne informacije o nalogu */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-600" />
          Osnovni podaci naloga
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-xs text-slate-500 block mb-1">
              Email adresa
            </span>
            <div className="flex items-center mt-2 gap-2 text-slate-900 font-medium">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              {user.email}
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">
              Tip korisnika (Uloga)
            </span>
            <span
              className={`inline-flex items-center mt-2 gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                isBusiness
                  ? "bg-purple-50 text-purple-700 border border-purple-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {isBusiness ? (
                <Building2 className="w-3 h-3" />
              ) : (
                <User className="w-3 h-3" />
              )}
              {isBusiness
                ? "Biznis (Pravno lice)"
                : "Individualni (Fizičko lice)"}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">
              Status naloga
            </span>
            <div className="flex items-center justify-between gap-2 mt-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  user.isActive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {user.isActive ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <XCircle className="w-3 h-3" />
                )}
                {user.isActive ? "Aktivan" : "Neaktivan"}
              </span>

              {toggleUserStatus && (
                <Button
                  variant="outline"
                  onClick={() => toggleUserStatus(user.id)}
                  className={`text-xs h-7 px-2.5 ${
                    user.isActive
                      ? "border-rose-200 text-rose-700 bg-white hover:bg-rose-50"
                      : "border-emerald-200 text-emerald-700 bg-white hover:bg-emerald-50"
                  }`}
                >
                  {user.isActive ? "Deaktiviraj" : "Aktiviraj"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2">
          {isBusiness ? (
            <Building2 className="w-4 h-4 text-purple-600" />
          ) : (
            <User className="w-4 h-4 text-cyan-600" />
          )}
          {isBusiness ? "Podaci o kompaniji" : "Lični podaci i finansije"}
        </h3>

        {isBusiness
          ? /* --- BIZNIS PROFIL --- */
            (() => {
              const profile = user.businessProfile;
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block mb-1">
                      Naziv kompanije
                    </span>
                    <p className="text-slate-900 font-semibold mt-2">
                      {profile?.company_name || "/"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-1">
                      PIB
                    </span>
                    <p className="text-slate-900 font-mono mt-2">
                      {profile?.pib || "/"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-1">
                      Matični broj
                    </span>
                    <p className="text-slate-900 font-mono mt-2">
                      {profile?.registration_number || "/"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 mt-3 block mb-2">
                      Godišnji prihod
                    </span>
                    <p className="text-emerald-700 font-semibold flex items-center gap-1">
                      {profile?.annual_revenue
                        ? Number(profile.annual_revenue).toLocaleString()
                        : "0"}{" "}
                      RSD
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      EBITDA
                    </span>
                    <p className="text-slate-900 font-medium">
                      {profile?.ebitda
                        ? Number(profile.ebitda).toLocaleString()
                        : "0"}{" "}
                      RSD
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      PDV obveznik
                    </span>
                    <p className="text-slate-900 font-medium">
                      {profile?.is_tax_payer !== null &&
                      profile?.is_tax_payer !== undefined
                        ? profile.is_tax_payer
                          ? "Da"
                          : "Ne"
                        : "/"}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      Spoljni mesečni dug
                    </span>
                    <p className="text-rose-700 font-medium">
                      {profile?.external_monthly_debt
                        ? Number(profile.external_monthly_debt).toLocaleString()
                        : "0"}{" "}
                      RSD
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      Datum osnivanja
                    </span>
                    <p className="text-slate-900 font-medium">
                      {profile?.founded_date
                        ? new Date(profile.founded_date).toLocaleDateString(
                            "sr-RS",
                          )
                        : "/"}
                    </p>
                  </div>
                </div>
              );
            })()
          : /* --- INDIVIDUALNI PROFIL --- */
            (() => {
              const profile = user.individualProfile;
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block mb-2">
                      Ime i prezime
                    </span>
                    <p className="text-slate-900 font-semibold">
                      {profile?.first_name} {profile?.last_name}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-2">
                      JMBG
                    </span>
                    <p className="text-slate-900 font-mono">
                      {profile?.jmbg || "/"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-2">
                      Status zaposlenja
                    </span>
                    <p className="text-slate-900 capitalize flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                      {profile?.employment_status || "/"}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      Vrsta ugovora
                    </span>
                    <p className="text-slate-900 font-medium">
                      {profile?.is_permanently_employed !== null &&
                      profile?.is_permanently_employed !== undefined
                        ? profile.is_permanently_employed
                          ? "Za stalno (Neodređeno)"
                          : "Na određeno"
                        : "/"}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      Datum zaposlenja
                    </span>
                    <p className="text-slate-900 font-medium">
                      {profile?.employment_start_date
                        ? new Date(
                            profile.employment_start_date,
                          ).toLocaleDateString("sr-RS")
                        : "/"}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      Mesečni neto prihod
                    </span>
                    <p className="text-emerald-700 font-semibold flex items-center gap-1">
                      {profile?.monthly_net_income
                        ? Number(profile.monthly_net_income).toLocaleString()
                        : "0"}{" "}
                      RSD
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block mb-2 mt-3">
                      Spoljni mesečni dug
                    </span>
                    <p className="text-rose-700 font-medium">
                      {profile?.external_monthly_debt
                        ? Number(profile.external_monthly_debt).toLocaleString()
                        : "0"}{" "}
                      RSD
                    </p>
                  </div>
                </div>
              );
            })()}
      </div>

      {/* Dodatni meta podaci */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          Kreiran: {new Date(user.created_at).toLocaleDateString("sr-RS")}
        </span>
      </div>
    </div>
  );
}
