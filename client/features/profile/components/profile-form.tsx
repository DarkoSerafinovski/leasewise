"use client";

import React from "react";
import { Building2, FileText } from "lucide-react";
import { UserProfileResponse } from "../types/profile";

interface ProfileFormProps {
  isBusiness: boolean;
  isEditing: boolean;
  displayName: string;
  profile: UserProfileResponse;
  setProfile: (val: UserProfileResponse) => void;
}

export function ProfileForm({
  isBusiness,
  isEditing,
  displayName,
  profile,
  setProfile,
}: ProfileFormProps) {
  const updateBusiness = (
    updates: Partial<NonNullable<typeof profile.businessProfile>>,
  ) => {
    if (!profile.businessProfile) return;

    const current = profile.businessProfile;

    setProfile({
      ...profile,
      businessProfile: {
        ...current,
        ...updates,
        annual_revenue: Number(
          updates.annual_revenue !== undefined
            ? updates.annual_revenue
            : current.annual_revenue,
        ),
        ebitda: Number(
          updates.ebitda !== undefined ? updates.ebitda : current.ebitda,
        ),
        external_monthly_debt: Number(
          updates.external_monthly_debt !== undefined
            ? updates.external_monthly_debt
            : current.external_monthly_debt,
        ),
      },
    });
  };

  const updateIndividual = (
    updates: Partial<NonNullable<typeof profile.individualProfile>>,
  ) => {
    if (!profile.individualProfile) return;

    const current = profile.individualProfile;

    setProfile({
      ...profile,
      individualProfile: {
        ...current,
        ...updates,
        monthly_net_income: Number(
          updates.monthly_net_income !== undefined
            ? updates.monthly_net_income
            : current.monthly_net_income,
        ),
        external_monthly_debt: Number(
          updates.external_monthly_debt !== undefined
            ? updates.external_monthly_debt
            : current.external_monthly_debt,
        ),
        employment_start_date:
          updates.employment_start_date !== undefined
            ? updates.employment_start_date
              ? new Date(updates.employment_start_date).toISOString()
              : null
            : current.employment_start_date,
      },
    });
  };

  const selectClassName =
    "w-full text-xs font-semibold text-slate-900 bg-white border border-slate-300 px-3 py-2.5 rounded-xl outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 disabled:bg-slate-50 disabled:border-slate-200 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors shadow-2xs";

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm text-slate-900">
      {isBusiness && profile.businessProfile ? (
        <>
          <h3 className="text-xs uppercase tracking-wider font-bold text-cyan-700 border-b border-slate-200 pb-3 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-cyan-600 shrink-0" /> Pravni i
            finansijski podaci kompanije
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField label="Naziv Kompanije" value={displayName} disabled />
            <InputField
              label="PIB"
              value={profile.businessProfile.pib}
              disabled
            />
            <InputField
              label="Matični Broj"
              value={profile.businessProfile.registration_number}
              disabled
            />

            <InputField
              label="Godišnji Prihod (€)"
              type="number"
              value={profile.businessProfile.annual_revenue}
              disabled={!isEditing}
              onChange={(e) =>
                updateBusiness({ annual_revenue: Number(e.target.value) })
              }
            />
            <InputField
              label="EBITDA (€)"
              type="number"
              value={profile.businessProfile.ebitda}
              disabled={!isEditing}
              onChange={(e) =>
                updateBusiness({ ebitda: Number(e.target.value) })
              }
            />
            <InputField
              label="Mesečna dugovanja firme (€)"
              type="number"
              value={profile.businessProfile.external_monthly_debt}
              disabled={!isEditing}
              onChange={(e) =>
                updateBusiness({
                  external_monthly_debt: Number(e.target.value),
                })
              }
            />

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Sistem PDV-a
              </label>
              <select
                disabled={!isEditing}
                value={profile.businessProfile.is_tax_payer ? "true" : "false"}
                onChange={(e) =>
                  updateBusiness({ is_tax_payer: e.target.value === "true" })
                }
                className={selectClassName}
              >
                <option value="true">U sistemu PDV-a (Pravo na odbitak)</option>
                <option value="false">Van sistema PDV-a</option>
              </select>
            </div>
          </div>
        </>
      ) : profile.individualProfile ? (
        <>
          <h3 className="text-xs uppercase tracking-wider font-bold text-cyan-700 border-b border-slate-200 pb-3 flex items-center gap-2">
            <FileText className="h-4 w-4 text-cyan-600 shrink-0" /> Lični podaci
            i detalji zaposlenja
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField label="Ime i prezime" value={displayName} disabled />
            <InputField
              label="JMBG"
              value={profile.individualProfile.jmbg}
              disabled
            />

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Status Zaposlenja
              </label>
              <select
                disabled={!isEditing}
                value={profile.individualProfile.employment_status}
                onChange={(e) => {
                  const newStatus = e.target.value;
                  updateIndividual({
                    employment_status: newStatus,
                    ...(newStatus === "unemployed" && {
                      employment_start_date: null,
                      is_permanently_employed: false,
                    }),
                  });
                }}
                className={selectClassName}
              >
                <option value="employed">Zaposlen (Employed)</option>
                <option value="self_employed">
                  Preduzetnik (Self-employed)
                </option>
                <option value="unemployed">Nezaposlen (Unemployed)</option>
              </select>
            </div>

            {profile.individualProfile.employment_status !== "unemployed" && (
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                  Vrsta Ugovora
                </label>
                <select
                  disabled={!isEditing}
                  value={
                    profile.individualProfile.is_permanently_employed
                      ? "true"
                      : "false"
                  }
                  onChange={(e) =>
                    updateIndividual({
                      is_permanently_employed: e.target.value === "true",
                    })
                  }
                  className={selectClassName}
                >
                  <option value="true">Na neodređeno vreme (Za stalno)</option>
                  <option value="false">Na određeno vreme</option>
                </select>
              </div>
            )}

            {profile.individualProfile.employment_status !== "unemployed" && (
              <InputField
                label="Datum početka zaposlenja"
                type="date"
                value={
                  profile.individualProfile.employment_start_date
                    ? new Date(profile.individualProfile.employment_start_date)
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
                disabled={!isEditing}
                onChange={(e) =>
                  updateIndividual({
                    employment_start_date: e.target.value
                      ? e.target.value
                      : null,
                  })
                }
              />
            )}

            <InputField
              label={
                profile.individualProfile.employment_status === "unemployed"
                  ? "Ostali mesečni prihodi (€)"
                  : "Mesečna neto plata (€)"
              }
              type="number"
              value={profile.individualProfile.monthly_net_income}
              disabled={!isEditing}
              onChange={(e) =>
                updateIndividual({ monthly_net_income: Number(e.target.value) })
              }
            />

            <InputField
              label="Eksterna mesečna dugovanja (€)"
              type="number"
              value={profile.individualProfile.external_monthly_debt}
              disabled={!isEditing}
              onChange={(e) =>
                updateIndividual({
                  external_monthly_debt: Number(e.target.value),
                })
              }
            />
          </div>
        </>
      ) : null}

      {isEditing && (
        <p className="text-xs text-slate-500 italic">
          * Napomena: Strogo fiksni pravni podaci poput PIB-a, JMBG-a i naziva
          se ne mogu menjati.
        </p>
      )}
    </div>
  );
}

interface InputFieldProps {
  label: string;
  type?: string;
  value: string | number;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function InputField({
  label,
  type = "text",
  value,
  disabled = false,
  onChange,
}: InputFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
        {label}
      </label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={onChange}
        className="w-full text-xs font-semibold text-slate-900 bg-white border border-slate-300 px-3 py-2.5 rounded-xl outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 disabled:bg-slate-50 disabled:border-slate-200 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors shadow-2xs"
      />
    </div>
  );
}
