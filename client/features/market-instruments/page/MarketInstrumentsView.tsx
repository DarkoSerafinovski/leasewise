"use client";

import { useEffect, useState } from "react";
import { useInvestments } from "../hooks/useInvestments";
import {
  CreateFullInstrumentDto,
  MarketInstrumentResponse,
} from "../types/Investments";
import MarketInstrumentsHeader from "../components/MarketIntrumentHeader";
import MarketInstrumentsTable from "../components/MarketInstrumentsTable";
import MarketInstrumentModal from "../components/MarketInstrumentModal";

export default function MarketInstrumentsView() {
  const {
    instruments,
    loading,
    error,
    fetchInstruments,
    createInstrument,
    updateInstrument,
    deleteInstrument,
  } = useInvestments();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [editingInstrument, setEditingInstrument] =
    useState<MarketInstrumentResponse | null>(null);

  const [formData, setFormData] = useState<CreateFullInstrumentDto>({
    ticker: "",
    name: "",
    asset_class: "EQUITY",
    expense_ratio_pct: 0,
    yields: {
      avg_yield_5y: 0,
      avg_yield_10y: 0,
      avg_yield_20y: 0,
      standard_deviation: 0,
      worst_year_drawdown: 0,
    },
  });

  useEffect(() => {
    fetchInstruments();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingInstrument(null);
    setFormData({
      ticker: "",
      name: "",
      asset_class: "EQUITY",
      expense_ratio_pct: 0,
      yields: {
        avg_yield_5y: 0,
        avg_yield_10y: 0,
        avg_yield_20y: 0,
        standard_deviation: 0,
        worst_year_drawdown: 0,
      },
    });
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MarketInstrumentResponse) => {
    setEditingInstrument(item);
    setFormData({
      ticker: item.ticker,
      name: item.name,
      asset_class: item.asset_class,
      expense_ratio_pct: item.expense_ratio_pct,
      yields: item.yields
        ? {
            avg_yield_5y: item.yields.avg_yield_5y,
            avg_yield_10y: item.yields.avg_yield_10y,
            avg_yield_20y: item.yields.avg_yield_20y,
            standard_deviation: item.yields.standard_deviation,
            worst_year_drawdown: item.yields.worst_year_drawdown,
          }
        : undefined,
    });
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  const handleOpenViewModal = (item: MarketInstrumentResponse) => {
    setEditingInstrument(item);
    setFormData({
      ticker: item.ticker,
      name: item.name,
      asset_class: item.asset_class,
      expense_ratio_pct: item.expense_ratio_pct,
      yields: item.yields,
    });
    setIsViewMode(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let success = false;

    // Kreiramo ravnu (flat) strukturu koja tačno odgovara CreateFullInstrumentDto-u na bekendu
    const payload = {
      ticker: formData.ticker,
      name: formData.name,
      asset_class: formData.asset_class,
      expense_ratio_pct: Number(formData.expense_ratio_pct || 0),
      avg_yield_5y: Number(formData.yields?.avg_yield_5y || 0),
      avg_yield_10y: Number(formData.yields?.avg_yield_10y || 0),
      avg_yield_20y: Number(formData.yields?.avg_yield_20y || 0),
      standard_deviation: Number(formData.yields?.standard_deviation || 0),
      worst_year_drawdown: Number(formData.yields?.worst_year_drawdown || 0),
    };

    console.log("Šaljem na bekend:", payload);

    if (editingInstrument) {
      success = await updateInstrument(editingInstrument.id, payload);
    } else {
      success = await createInstrument(payload);
    }

    if (success) {
      setIsModalOpen(false);
      fetchInstruments();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Da li ste sigurni da želite da obrišete ovaj instrument?")) {
      await deleteInstrument(id);
    }
  };

  const getAssetClassBadgeColor = (assetClass: string) => {
    switch (assetClass) {
      case "EQUITY":
        return "bg-cyan-50 text-cyan-700 border border-cyan-200";
      case "FIXED_INCOME":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "COMMODITY":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      case "CRYPTO":
        return "bg-purple-50 text-purple-700 border border-purple-200";
      default:
        return "bg-slate-100 text-slate-700 border border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <MarketInstrumentsHeader onOpenCreateModal={handleOpenCreateModal} />

        {error && (
          <div className="rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-700 border border-rose-200 shadow-2xs">
            {error}
          </div>
        )}

        <MarketInstrumentsTable
          instruments={instruments}
          loading={loading}
          getAssetClassBadgeColor={getAssetClassBadgeColor}
          onView={handleOpenViewModal}
          onEdit={handleOpenEditModal}
          onDelete={handleDelete}
        />

        <MarketInstrumentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingInstrument={editingInstrument}
          isViewMode={isViewMode}
          formData={formData}
          setFormData={setFormData}
        />
      </div>
    </div>
  );
}
