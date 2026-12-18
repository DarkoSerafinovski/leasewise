"use client";

import React, { useState, useEffect } from "react";
import { AlertCircle, Loader2, ShieldAlert, Award, Layers } from "lucide-react";
import { useInvestmentProfile } from "@/features/investments-profile/hooks/useInvestmentProfile";
import { useInvestmentProfileMutations } from "../hooks/useInvestmentProfileMutations";
import { ExperienceLevel, RiskLevel } from "../types/levels";
import { InvestmentProfileForm } from "../components/InvestmentProfileForm";
import { getStavkeLabel } from "@/utils/functions";
import { InvestmentProfileList } from "../components/InvestmentProfileList";

export default function LevelsView() {
  const {
    riskLevels,
    experienceLevels,
    isLoadingOptions,
    optionsError,
    fetchOptions,
  } = useInvestmentProfile();

  const {
    loading: mutationLoading,
    error: mutationError,
    createRiskLevel,
    updateRiskLevel,
    deleteRiskLevel,
    createExperienceLevel,
    updateExperienceLevel,
    deleteExperienceLevel,
  } = useInvestmentProfileMutations();

  // Lokalna stanja za tabove
  const [activeTab, setActiveTab] = useState<"risks" | "experiences">("risks");

  // Stanje za formu (kreiranje / izmena)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [riskForm, setRiskForm] = useState({
    name: "",
    max_risk_score: 0,
    description: "",
  });
  const [expForm, setExpForm] = useState({ name: "", access_level: 1 });

  useEffect(() => {
    fetchOptions();
  }, []);

  const handleEditRisk = (risk: RiskLevel) => {
    setEditingId(risk.id);
    setRiskForm({
      name: risk.name,
      max_risk_score: risk.max_risk_score,
      description: risk.description || "",
    });
  };

  const handleEditExp = (exp: ExperienceLevel) => {
    setEditingId(exp.id);
    setExpForm({
      name: exp.name,
      access_level: exp.access_level,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setRiskForm({ name: "", max_risk_score: 0, description: "" });
    setExpForm({ name: "", access_level: 1 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (activeTab === "risks") {
        if (editingId) {
          await updateRiskLevel(editingId, riskForm);
        } else {
          await createRiskLevel(riskForm);
        }
      } else {
        if (editingId) {
          await updateExperienceLevel(editingId, expForm);
        } else {
          await createExperienceLevel(expForm);
        }
      }
      resetForm();
      fetchOptions();
    } catch {}
  };

  const handleDeleteRisk = async (id: number) => {
    if (confirm("Da li ste sigurni da želite da obrišete ovaj nivo rizika?")) {
      await deleteRiskLevel(id);
      fetchOptions();
    }
  };

  const handleDeleteExp = async (id: number) => {
    if (
      confirm("Da li ste sigurni da želite da obrišete ovaj nivo iskustva?")
    ) {
      await deleteExperienceLevel(id);
      fetchOptions();
    }
  };

  if (isLoadingOptions) {
    return (
      <div className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600">
        <div className="relative flex items-center justify-center">
          <div className="absolute h-12 w-12 rounded-full bg-emerald-500/15 blur-md animate-pulse" />
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 relative z-10" />
        </div>
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
          Učitavanje parametara...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-1">
              <Layers className="h-3.5 w-3.5" />
              <span>Sistemska podešavanja</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
              Nivoi rizika i iskustva
            </h1>
            <p className="text-sm text-slate-600 max-w-xl">
              Upravljajte parametrima profila investitora, nivoima pristupa i
              matrikama rizičnosti.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setActiveTab("risks");
                resetForm();
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "risks"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Nivoi rizika</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("experiences");
                resetForm();
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "experiences"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Nivoi iskustva</span>
            </button>
          </div>
        </div>

        {(optionsError || mutationError) && (
          <div className="flex items-start gap-3 rounded-2xl bg-rose-50 p-4 text-rose-700 border border-rose-200 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
            <div className="text-sm font-medium">
              {optionsError || mutationError}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1">
            <InvestmentProfileForm
              activeTab={activeTab}
              editingId={editingId}
              riskForm={riskForm}
              setRiskForm={setRiskForm}
              expForm={expForm}
              setExpForm={setExpForm}
              onSubmit={handleSubmit}
              onCancel={resetForm}
              loading={mutationLoading}
            />
          </div>

          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                {activeTab === "risks" ? (
                  <>
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                    <span>Postojeći nivoi rizika</span>
                  </>
                ) : (
                  <>
                    <Award className="h-4 w-4 text-emerald-600" />
                    <span>Postojeći nivoi iskustva</span>
                  </>
                )}
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {getStavkeLabel(
                  activeTab === "risks"
                    ? riskLevels?.length || 0
                    : experienceLevels?.length || 0,
                )}
              </span>
            </div>

            {activeTab === "risks" ? (
              <InvestmentProfileList
                items={riskLevels || []}
                type="risks"
                onEdit={(item) => handleEditRisk(item as RiskLevel)}
                onDelete={handleDeleteRisk}
              />
            ) : (
              <InvestmentProfileList
                items={experienceLevels || []}
                type="experiences"
                onEdit={(item) => handleEditExp(item as ExperienceLevel)}
                onDelete={handleDeleteExp}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
