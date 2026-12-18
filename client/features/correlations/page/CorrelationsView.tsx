"use client";

import { useEffect, useState } from "react";

import { Pagination } from "@/components/ui/Pagination";
import { useCorrelations } from "../hooks/useCorrelations";
import { useInvestments } from "@/features/market-instruments/hooks/useInvestments";
import {
  CreateCorrelationDto,
  MarketCorrelationResponse,
} from "../types/Correlations";
import { CorrelationsHeader } from "../components/CorrelationsHeader";
import { MarketCorrelationsTable } from "../components/MarketCorrelationsTable";
import { MarketCorrelationModal } from "../components/MarketCorrelationModal";

export default function MarketCorrelationsView() {
  const {
    correlations,
    loading,
    error,
    page,
    lastPage,
    fetchCorrelations,
    createCorrelation,
    updateCorrelation,
    deleteCorrelation,
  } = useCorrelations();

  const { instruments, fetchInstruments } = useInvestments();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCorrelation, setEditingCorrelation] =
    useState<MarketCorrelationResponse | null>(null);

  const [formData, setFormData] = useState<CreateCorrelationDto>({
    instrument_a_id: "",
    instrument_b_id: "",
    correlation_coefficient: 0,
  });

  useEffect(() => {
    fetchCorrelations(1);
    fetchInstruments();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingCorrelation(null);
    setFormData({
      instrument_a_id: "",
      instrument_b_id: "",
      correlation_coefficient: 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MarketCorrelationResponse) => {
    setEditingCorrelation(item);
    setFormData({
      instrument_a_id: item.instrument_a.id,
      instrument_b_id: item.instrument_b.id,
      correlation_coefficient: item.correlation_coefficient,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let success = false;

    if (editingCorrelation) {
      success = await updateCorrelation(
        editingCorrelation.id,
        Number(formData.correlation_coefficient),
      );
    } else {
      success = await createCorrelation({
        ...formData,
        correlation_coefficient: Number(formData.correlation_coefficient),
      });
    }

    if (success) {
      setIsModalOpen(false);
      fetchCorrelations(page);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Da li ste sigurni da želite da obrišete ovu korelaciju?")) {
      await deleteCorrelation(id);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <CorrelationsHeader onAddClick={handleOpenCreateModal} />

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
        <MarketCorrelationsTable
          correlations={correlations}
          instruments={instruments}
          loading={loading}
          onEdit={handleOpenEditModal}
          onDelete={handleDelete}
        />

        <div className="px-4 border-t border-gray-200 dark:border-gray-800">
          <Pagination
            currentPage={page}
            totalPages={lastPage}
            onPageChange={(newPage) => fetchCorrelations(newPage)}
          />
        </div>
      </div>

      <MarketCorrelationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        editingCorrelation={editingCorrelation}
        formData={formData}
        setFormData={setFormData}
        instruments={instruments}
      />
    </div>
  );
}
