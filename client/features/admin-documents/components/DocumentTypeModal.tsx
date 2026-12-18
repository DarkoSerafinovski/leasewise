import React, { useState } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { UpsertDocumentTypeDto } from "../hooks/useDocumentTypes";

interface DocumentTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: UpsertDocumentTypeDto) => Promise<void>;
  initialData?: UpsertDocumentTypeDto | null;
  isEditing: boolean;
}

export function DocumentTypeModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEditing,
}: DocumentTypeModalProps) {
  const [formData, setFormData] = useState<UpsertDocumentTypeDto>(
    initialData || {
      name: "",
      code: "",
      is_mandatory: false,
    },
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Došlo je do greške.";
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-8 shadow-2xl space-y-6 text-slate-900">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {isEditing ? "Izmeni tip dokumenta" : "Novi tip dokumenta"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmitForm} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
              Naziv dokumenta
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Npr. Lična karta"
              className="w-full p-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-blue-600 transition-colors shadow-2xs"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
              Kod dokumenta (Jedinstveni identifikator)
            </label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
              placeholder="Npr. ID_CARD"
              className="w-full p-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-blue-600 transition-colors shadow-2xs"
            />
          </div>

          <div className="flex items-center space-x-3 pt-2 gap-1">
            <input
              type="checkbox"
              id="is_mandatory"
              checked={formData.is_mandatory}
              onChange={(e) =>
                setFormData({ ...formData, is_mandatory: e.target.checked })
              }
              className="h-4 w-4 rounded bg-white border-slate-300 text-blue-600 focus:ring-blue-600 focus:ring-offset-0 cursor-pointer"
            />
            <label
              htmlFor="is_mandatory"
              className="text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Obavezan dokument za korisnike
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center space-x-2 px-5 py-2.5 gap-1 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>{isEditing ? "Sačuvaj izmene" : "Kreiraj tip"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
