"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Trash2, Edit2, Check, X, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { MarketCategory } from "@/features/edit-asset/types/features";

interface MarketDepreciationListProps {
  categories: MarketCategory[];
  onUpdateCategory: (
    id: number,
    dto: {
      category_name?: string;
      year_1_pct?: number;
      annual_avg_pct?: number;
      is_appreciation?: boolean;
    },
  ) => Promise<void> | void;
  onDeleteCategory: (id: number) => Promise<void> | void;
  loading?: boolean;
  itemsPerPage?: number;
}

export const MarketDepreciationList: React.FC<MarketDepreciationListProps> = ({
  categories,
  onUpdateCategory,
  onDeleteCategory,
  loading = false,
  itemsPerPage = 6,
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editYear1Pct, setEditYear1Pct] = useState("");
  const [editAnnualAvgPct, setEditAnnualAvgPct] = useState("");
  const [editIsAppreciation, setEditIsAppreciation] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const handleStartEdit = (item: MarketCategory) => {
    setEditingId(item.id);
    setEditName(item.category_name);
    setEditYear1Pct(item.year_1_pct.toString());
    setEditAnnualAvgPct(item.annual_avg_pct.toString());
    setEditIsAppreciation(item.is_appreciation);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditYear1Pct("");
    setEditAnnualAvgPct("");
    setEditIsAppreciation(false);
  };

  const handleSaveEdit = async (id: number) => {
    if (!editName.trim()) return;

    const y1 = parseFloat(editYear1Pct);
    const avg = parseFloat(editAnnualAvgPct);

    if (isNaN(y1) || isNaN(avg)) return;

    await onUpdateCategory(id, {
      category_name: editName.trim(),
      year_1_pct: y1,
      annual_avg_pct: avg,
      is_appreciation: editIsAppreciation,
    });
    handleCancelEdit();
  };

  const totalPages = Math.ceil(categories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentCategories = categories.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(totalPages);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 text-slate-900">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-600" />
          Postojeće kategorije amortizacije ({categories.length})
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Pregledajte, izmenite ili obrišite pravila procene vrednosti.
        </p>
      </div>

      <div className="space-y-3">
        {categories.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-300 bg-slate-50 rounded-xl text-slate-500 text-sm font-medium">
            Nema unetih kategorija amortizacije.
          </div>
        ) : (
          currentCategories.map((item) => {
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 hover:bg-white border border-slate-200 rounded-xl p-4 transition-all shadow-2xs"
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4">
                      <Input
                        label=""
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Naziv..."
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Input
                        label=""
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={editYear1Pct}
                        onChange={(e) => setEditYear1Pct(e.target.value)}
                        placeholder="1. god %"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Input
                        label=""
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={editAnnualAvgPct}
                        onChange={(e) => setEditAnnualAvgPct(e.target.value)}
                        placeholder="Godišnji %"
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editIsAppreciation}
                        onChange={(e) =>
                          setEditIsAppreciation(e.target.checked)
                        }
                        className="w-4 h-4 rounded border-slate-300 bg-white text-cyan-600 focus:ring-cyan-600 cursor-pointer"
                        title="Rast vrednosti"
                      />
                      <span className="text-xs font-medium text-slate-700">
                        Rast
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-900 font-semibold truncate">
                        {item.category_name}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border shrink-0 ${
                          item.is_appreciation
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-cyan-50 border-cyan-200 text-cyan-700"
                        }`}
                      >
                        {item.is_appreciation ? "Aprecijacija" : "Amortizacija"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span>
                        1. godina: {(Number(item.year_1_pct) * 100).toFixed(0)}%
                      </span>
                      <span>
                        Godišnji prosek:{" "}
                        {(Number(item.annual_avg_pct) * 100).toFixed(0)}%
                      </span>
                    </div>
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
                        onClick={() => onDeleteCategory(item.id)}
                        disabled={loading}
                        className="hover:bg-rose-600 text-rose-700 hover:text-white border-rose-200 hover:border-rose-600 h-9.5 px-3 transition-colors"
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
