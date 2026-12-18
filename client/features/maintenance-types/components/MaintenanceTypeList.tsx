"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Trash2, Edit2, Check, X, Wrench } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { MaintenanceType } from "@/features/edit-asset/types/features";
import { Pagination } from "@/components/ui/Pagination";

interface MaintenanceTypeListProps {
  types: MaintenanceType[];
  onUpdateType: (
    id: string | number,
    dto: { name?: string; target_type?: string; description?: string },
  ) => Promise<void> | void;
  onDeleteType: (id: string | number) => Promise<void> | void;
  loading?: boolean;
  itemsPerPage?: number;
}

export const MaintenanceTypeList: React.FC<MaintenanceTypeListProps> = ({
  types,
  onUpdateType,
  onDeleteType,
  loading = false,
  itemsPerPage = 6,
}) => {
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editName, setEditName] = useState("");
  const [editTargetType, setEditTargetType] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const targetTypeOptions = [
    { value: "vehicle", label: "Vozilo" },
    { value: "property", label: "Objekat" },
    { value: "general", label: "Generalno" },
  ];

  const handleStartEdit = (item: MaintenanceType) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditTargetType(item.target_type || "vehicle");
    setEditDescription(item.description || "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditTargetType("");
    setEditDescription("");
  };

  const handleSaveEdit = async (id: string | number) => {
    if (!editName.trim()) return;
    await onUpdateType(id, {
      name: editName.trim(),
      target_type: editTargetType,
      description: editDescription.trim() || undefined,
    });
    handleCancelEdit();
  };

  const totalPages = Math.ceil(types.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTypes = types.slice(startIndex, startIndex + itemsPerPage);

  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(totalPages);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 text-slate-900">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Wrench className="h-5 w-5 text-emerald-600" />
          Postojeći tipovi održavanja ({types.length})
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Pregledajte, izmenite ili obrišite stavke iz šifarnika održavanja.
        </p>
      </div>

      <div className="space-y-3">
        {types.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-300 bg-slate-50 rounded-xl text-slate-500 text-sm font-medium">
            Nema unetih tipova održavanja.
          </div>
        ) : (
          currentTypes.map((item) => {
            const isEditing = editingId === item.id;
            const currentTarget = item.target_type || "vehicle";

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 hover:bg-white border border-slate-200 rounded-xl p-4 transition-all shadow-2xs"
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-5">
                      <Input
                        label=""
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Naziv..."
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <Select
                        label=""
                        options={targetTypeOptions}
                        value={editTargetType}
                        onChange={(e) => setEditTargetType(e.target.value)}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Input
                        label=""
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Opis..."
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-900 font-semibold truncate">
                        {item.name}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border shrink-0 ${
                          currentTarget === "vehicle"
                            ? "bg-cyan-50 border-cyan-200 text-cyan-700"
                            : currentTarget === "property"
                              ? "bg-purple-50 border-purple-200 text-purple-700"
                              : "bg-amber-50 border-amber-200 text-amber-700"
                        }`}
                      >
                        {currentTarget === "vehicle"
                          ? "Vozilo"
                          : currentTarget === "property"
                            ? "Objekat"
                            : "Generalno"}
                      </span>
                    </div>
                    {item.description && (
                      <span className="text-xs text-slate-600 truncate">
                        {item.description}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleSaveEdit(item.id)}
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
                        onClick={() => handleStartEdit(item)}
                        disabled={loading}
                        className="  text-slate-700 border-slate-300 hover:border-slate-400 h-9.5 px-3 transition-colors"
                        title="Izmeni"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => onDeleteType(item.id)}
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
