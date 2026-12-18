"use client";

import React, { useState } from "react";
import { Feature } from "@/features/assets-catalog/types/assets";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Trash2, Edit2, Check, X, Layers } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";

interface FeatureListProps {
  features: Feature[];
  onUpdateFeature: (
    id: string | number,
    newName: string,
    newTargetType: string,
  ) => Promise<void> | void;
  onDeleteFeature: (id: string | number) => Promise<void> | void;
  loading?: boolean;
  itemsPerPage?: number; // Broj elemenata po stranici (opciono, podrazumevano 6 ili 10)
}

export const FeatureList: React.FC<FeatureListProps> = ({
  features,
  onUpdateFeature,
  onDeleteFeature,
  loading = false,
  itemsPerPage = 6,
}) => {
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editName, setEditName] = useState("");
  const [editTargetType, setEditTargetType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const handleStartEdit = (feature: Feature) => {
    setEditingId(feature.id);
    setEditName(feature.name);
    setEditTargetType(feature.category || "vehicle_equipment");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditTargetType("");
  };

  const handleSaveEdit = async (id: string | number) => {
    if (!editName.trim()) return;
    await onUpdateFeature(id, editName.trim(), editTargetType);
    handleCancelEdit();
  };

  const targetTypeOptions = [
    { value: "vehicle_equipment", label: "Vozilo" },
    { value: "property_feature", label: "Objekat" },
  ];

  // Računanje paginacije
  const totalPages = Math.ceil(features.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentFeatures = features.slice(startIndex, startIndex + itemsPerPage);

  // Ako se brisanjem smanji broj strana, vraćamo se na validnu stranicu
  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(totalPages);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 text-slate-900">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-600" />
          Postojeće karakteristike ({features.length})
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Pregledajte, izmenite ili obrišite definisane karakteristike za
          imovinu.
        </p>
      </div>

      <div className="space-y-3">
        {features.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-300 bg-slate-50 rounded-xl text-slate-500 text-sm font-medium">
            Nema kreiranih karakteristika.
          </div>
        ) : (
          currentFeatures.map((feature) => {
            const isEditing = editingId === feature.id;
            const currentType = feature.category || "vehicle_equipment";

            return (
              <div
                key={feature.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 hover:bg-white border border-slate-200 rounded-xl p-4 transition-all shadow-2xs"
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-7">
                      <Input
                        label=""
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Naziv karakteristike..."
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <Select
                        label=""
                        options={targetTypeOptions}
                        value={editTargetType}
                        onChange={(e) => setEditTargetType(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-slate-900 font-semibold truncate">
                      {feature.name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border shrink-0 ${
                        currentType === "vehicle_equipment"
                          ? "bg-cyan-50 border-cyan-200 text-cyan-700"
                          : "bg-purple-50 border-purple-200 text-purple-700"
                      }`}
                    >
                      {currentType === "vehicle_equipment"
                        ? "Vozilo"
                        : "Objekat"}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleSaveEdit(feature.id)}
                        disabled={loading || !editName.trim()}
                        className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border-emerald-200 hover:border-emerald-600 h-9.5 px-3 transition-colors"
                        title="Sačuvaj"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCancelEdit}
                        disabled={loading}
                        className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300 h-9.5 px-3 transition-colors"
                        title="Otkaži"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleStartEdit(feature)}
                        disabled={loading}
                        className="bg-amber-200 text-slate-700 border-slate-300 hover:border-slate-400 h-9.5 px-3 transition-colors"
                        title="Izmeni"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => onDeleteFeature(feature.id)}
                        disabled={loading}
                        className=" hover:bg-rose-600 text-rose-700 hover:text-white border-rose-200 hover:border-rose-600 h-9.5 px-3 transition-colors"
                        title="Obriši"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(page)}
      />
    </div>
  );
};
