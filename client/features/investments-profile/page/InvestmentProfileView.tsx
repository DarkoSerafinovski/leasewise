"use client";

import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  ShieldAlert,
  BrainCircuit,
  Calendar,
  Check,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useInvestmentProfile } from "../hooks/useInvestmentProfile";
import { MetricCard } from "../components/MetricCard";
import { RiskToleranceSelector } from "../components/RistToleranceSelector";
import { ExperienceLevelSelector } from "../components/ExperienceLevelSelector";
import { AssetClassesPanel } from "../components/AssetClassesPanel";

export default function InvestmentProfileView() {
  const {
    profile,
    riskLevels,
    experienceLevels,
    loading,
    error,
    fetchProfile,
    fetchOptions,
    saveProfile,
  } = useInvestmentProfile();

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    risk_tolerance_id: 1,
    experience_level_id: 1,
    preferred_asset_classes: [] as string[],
  });

  useEffect(() => {
    fetchProfile();
    fetchOptions();
  }, []);

  const handleStartEditing = () => {
    if (profile) {
      setFormData({
        risk_tolerance_id: profile.risk_tolerance.id,
        experience_level_id: profile.experience_level.id,
        preferred_asset_classes: [...profile.preferred_asset_classes],
      });
    }
    setIsEditing(true);
  };

  const handleAssetClassToggle = (asset: string) => {
    if (!effectiveIsEditing) return;
    setFormData((prev) => {
      const current = prev.preferred_asset_classes;
      const updated = current.includes(asset)
        ? current.filter((item) => item !== asset)
        : [...current, asset];
      return { ...prev, preferred_asset_classes: updated };
    });
  };

  const handleSave = async () => {
    try {
      console.log("KLIKNUTO");
      await saveProfile(formData);
      setIsEditing(false);
    } catch (err) {
      console.error("Greška prilikom čuvanja profila:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-12 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center">
        {error}
      </div>
    );
  }

  const isProfileMissing = !loading && !profile;
  const effectiveIsEditing = isProfileMissing || isEditing;

  const currentRiskId = effectiveIsEditing
    ? formData.risk_tolerance_id
    : (profile?.risk_tolerance.id ?? 1);
  const currentExpId = effectiveIsEditing
    ? formData.experience_level_id
    : (profile?.experience_level.id ?? 1);
  const currentAssets = effectiveIsEditing
    ? formData.preferred_asset_classes
    : profile?.preferred_asset_classes || [];

  const currentRisk = riskLevels.find((r) => r.id === currentRiskId);
  const currentExperience = experienceLevels.find((e) => e.id === currentExpId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2 text-white">
            <TrendingUp className="h-6 w-6 text-emerald-400" /> Investicioni
            Profil
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {!isProfileMissing
              ? "Definišite parametre rizika i klase imovine kako bi algoritam prilagodio ponude vašem investicionom senzibilitetu."
              : "Dobrodošli! Kreirajte svoj investicioni profil kako biste otključali odgovarajuće ponude i instrumente."}
          </p>
        </div>

        {!isProfileMissing && !isEditing ? (
          <Button
            onClick={handleStartEditing}
            variant="secondary"
            className="text-xs font-bold text-slate-200 border-slate-800 hover:border-emerald-500/30"
          >
            <RefreshCw className="h-3.5 w-3.5 text-emerald-400" /> Ažuriraj
            profil
          </Button>
        ) : isEditing && !isProfileMissing ? (
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setIsEditing(false)}
              variant="secondary"
              className="text-slate-400 border-slate-900/60 hover:bg-slate-900 bg-slate-900/30"
            >
              Otkaži
            </Button>
            <Button
              onClick={handleSave}
              variant="primary"
              className="text-slate-950 bg-emerald-500 hover:bg-emerald-600 shadow-lg"
            >
              <Check className="h-3.5 w-3.5" /> Sačuvaj konfiguraciju
            </Button>
          </div>
        ) : isProfileMissing ? (
          <Button
            onClick={handleSave}
            variant="primary"
            className="text-slate-950 bg-emerald-500 hover:bg-emerald-600 shadow-lg font-bold"
          >
            <Check className="h-3.5 w-3.5" /> Kreirajte profil
          </Button>
        ) : null}
      </div>

      {isProfileMissing ? (
        <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Profil nije kreiran
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Izaberite željeni nivo rizika, iskustva i klase imovine u
              nastavku, pa kliknite dugme za kreiranje.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard
            title="Tolerancija na rizik"
            value={
              currentRisk
                ? `${currentRisk.name} (Max: ${currentRisk.max_risk_score})`
                : "Nije izabrano"
            }
            icon={ShieldAlert}
            iconColor="text-amber-400"
            bgColor="bg-amber-500/10"
          />
          <MetricCard
            title="Nivo Iskustva"
            value={
              currentExperience
                ? `${currentExperience.name} (Nivo: ${currentExperience.access_level})`
                : "Nije izabrano"
            }
            icon={BrainCircuit}
            iconColor="text-blue-400"
            bgColor="bg-blue-500/10"
          />
          <MetricCard
            title="Poslednji upitnik"
            value={
              profile?.last_test_date
                ? new Date(profile.last_test_date).toLocaleDateString("sr-RS")
                : "Nema podatka"
            }
            icon={Calendar}
            iconColor="text-emerald-400"
            bgColor="bg-emerald-500/10"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RiskToleranceSelector
            selectedId={currentRiskId || 1}
            riskLevels={riskLevels}
            isEditing={effectiveIsEditing}
            onSelect={(id) =>
              setFormData((p) => ({ ...p, risk_tolerance_id: id }))
            }
          />

          <ExperienceLevelSelector
            selectedId={currentExpId || 1}
            experienceLevels={experienceLevels}
            isEditing={effectiveIsEditing}
            onSelect={(id) =>
              setFormData((p) => ({ ...p, experience_level_id: id }))
            }
          />
        </div>

        <div className="lg:col-span-1">
          <AssetClassesPanel
            selectedAssets={currentAssets}
            isEditing={effectiveIsEditing}
            onToggle={handleAssetClassToggle}
          />
        </div>
      </div>
    </div>
  );
}
