import React from "react";
import {
  Loader2,
  PlusCircle,
  Sparkles,
  X,
  Type,
  Gauge,
  Layers,
  FileText,
} from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface InvestmentProfileFormProps {
  activeTab: "risks" | "experiences";
  editingId: number | null;
  riskForm: { name: string; max_risk_score: number; description: string };
  setRiskForm: React.Dispatch<
    React.SetStateAction<{
      name: string;
      max_risk_score: number;
      description: string;
    }>
  >;
  expForm: { name: string; access_level: number };
  setExpForm: React.Dispatch<
    React.SetStateAction<{ name: string; access_level: number }>
  >;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  loading: boolean;
}

export function InvestmentProfileForm({
  activeTab,
  editingId,
  riskForm,
  setRiskForm,
  expForm,
  setExpForm,
  onSubmit,
  onCancel,
  loading,
}: InvestmentProfileFormProps) {
  const isEditing = editingId !== null;

  return (
    <div className="relative rounded-2xl bg-white p-6 border border-slate-200 shadow-sm text-slate-900">
      <div className="absolute -top-10 -left-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between pb-2 mb-5 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
            {isEditing ? (
              <Sparkles className="h-4 w-4" />
            ) : (
              <PlusCircle className="h-4 w-4" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              {isEditing
                ? "Izmeni stavku"
                : activeTab === "risks"
                  ? "Novi nivo rizika"
                  : "Novi nivo iskustva"}
            </h2>
            <p className="text-xs text-slate-600">
              {isEditing
                ? "Ažurirajte postojeće parametre"
                : "Unesite parametre za novu stavku"}
            </p>
          </div>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Otkaži izmenu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {activeTab === "risks" ? (
        <form onSubmit={onSubmit} className="relative z-10 space-y-4">
          <Input
            label="Naziv"
            icon={Type}
            required
            placeholder="npr. Konzervativan"
            value={riskForm.name}
            onChange={(e) => setRiskForm({ ...riskForm, name: e.target.value })}
          />

          <Input
            label="Maksimalni skor rizika (0 - 1)"
            icon={Gauge}
            type="number"
            step="0.01"
            min="0"
            max="1"
            required
            value={riskForm.max_risk_score}
            onChange={(e) =>
              setRiskForm({
                ...riskForm,
                max_risk_score: parseFloat(e.target.value) || 0,
              })
            }
          />

          <div className="space-y-1.5 text-left">
            <label className="text-[11px] uppercase font-bold text-slate-600 tracking-wider block">
              Opis
            </label>
            <div className="relative">
              <FileText className="absolute left-3.5 mt-4 h-4 w-4 text-slate-400 pointer-events-none" />
              <textarea
                rows={3}
                placeholder="Kratak opis nivoa rizika..."
                value={riskForm.description}
                onChange={(e) =>
                  setRiskForm({ ...riskForm, description: e.target.value })
                }
                className="w-full text-sm bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/20 transition-all font-medium resize-none block leading-relaxed shadow-2xs"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="flex-1"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? "Sačuvaj izmene" : "Kreiraj stavku"}
            </Button>
            {isEditing && (
              <Button type="button" variant="secondary" onClick={onCancel}>
                Otkaži
              </Button>
            )}
          </div>
        </form>
      ) : (
        <form onSubmit={onSubmit} className="relative z-10 space-y-4">
          <Input
            label="Naziv"
            icon={Type}
            required
            placeholder="npr. Početnik"
            value={expForm.name}
            onChange={(e) => setExpForm({ ...expForm, name: e.target.value })}
          />

          <Input
            label="Pristupni nivo (1 - 5)"
            icon={Layers}
            type="number"
            min="1"
            max="5"
            required
            value={expForm.access_level}
            onChange={(e) =>
              setExpForm({
                ...expForm,
                access_level: parseInt(e.target.value) || 1,
              })
            }
          />

          <div className="flex gap-2.5 pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="flex-1"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? "Sačuvaj izmene" : "Kreiraj stavku"}
            </Button>
            {isEditing && (
              <Button type="button" variant="secondary" onClick={onCancel}>
                Otkaži
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
