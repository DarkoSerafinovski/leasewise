"use client";

import React, { useEffect, useState } from "react";
import { useAuth, UserRole } from "@/context/AuthContext";
import { Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useProfile } from "../hooks/useProfile";
import { useDocuments } from "../hooks/useDocuments";
import { ProfileAvatar } from "../components/profile-avatar";
import { AccountInfo } from "../components/account-info";
import { DocumentsCard } from "../components/documents-card";
import { ProfileForm } from "../components/profile-form";

export default function ProfileView() {
  const { user } = useAuth();
  const {
    profile,
    loading: loadingProfile,
    fetchProfile,
    updateIndividual,
    updateBusiness,
    setProfile,
  } = useProfile();
  const {
    approvedDocuments,
    loading: documentLoading,
    fetchApprovedDocuments,
  } = useDocuments();

  const isBusiness = user?.role === UserRole.BUSINESS;
  const displayName = user?.name || "Korisnik aplikacije";

  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchApprovedDocuments();
  }, []);

  const handleSave = async () => {
    if (!profile) return;

    try {
      setIsSubmitting(true);

      if (isBusiness && profile.businessProfile) {
        const { annual_revenue, ebitda, external_monthly_debt, is_tax_payer } =
          profile.businessProfile;
        await updateBusiness({
          annual_revenue,
          ebitda,
          external_monthly_debt,
          is_tax_payer,
        });
      } else if (!isBusiness && profile.individualProfile) {
        const {
          employment_status,
          employment_start_date,
          is_permanently_employed,
          monthly_net_income,
          external_monthly_debt,
        } = profile.individualProfile;

        await updateIndividual({
          employment_status,
          employment_start_date: employment_start_date
            ? new Date(employment_start_date)
            : null,
          is_permanently_employed,
          monthly_net_income,
          external_monthly_debt,
        });
      }

      setIsEditing(false);
      await fetchProfile();
    } catch (error) {
      console.error("Greška pri čuvanju profila:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchProfile();
  };

  if (loadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-100 text-slate-600">
        <p className="text-xs font-medium animate-pulse">
          Učitavanje podataka...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Moj Profil
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Upravljajte ličnim i finansijskim parametrima koji diktiraju
            Leasewise lizing kalkulacije.
          </p>
        </div>

        {!isEditing ? (
          <Button
            variant="secondary"
            onClick={() => setIsEditing(true)}
            className="text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-2xs cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5 text-cyan-600" />
            Izmeni podatke
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border-slate-300 w-full sm:w-auto cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Otkaži
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={isSubmitting}
              className="text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 shadow-xs w-full sm:w-auto cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              {isSubmitting ? "Čuvanje..." : "Sačuvaj promene"}
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <ProfileAvatar displayName={displayName} isBusiness={isBusiness} />
          <AccountInfo
            email={user?.email || "Nije dostupno"}
            userRole={user!.role}
          />
          <DocumentsCard
            documents={approvedDocuments}
            loading={documentLoading}
          />
        </div>

        <div className="lg:col-span-2">
          {profile && (
            <ProfileForm
              isBusiness={isBusiness}
              isEditing={isEditing}
              displayName={displayName}
              profile={profile}
              setProfile={setProfile}
            />
          )}
        </div>
      </div>
    </div>
  );
}
