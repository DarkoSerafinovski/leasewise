"use client";

import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import {
  IndexRate,
  IndexRatePayload,
  useIndexRates,
} from "../hooks/useIndexRates";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { IndexRateTable } from "../components/IndexRateTable";
import { IndexRateModal } from "../components/IndexRateModal";

export default function IndexRatesView() {
  const {
    rates,
    loading,
    error,
    fetchRates,
    createRate,
    updateRate,
    deleteRate,
  } = useIndexRates();

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRate, setEditingRate] = useState<IndexRate | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const handleOpenCreateModal = () => {
    setEditingRate(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (rate: IndexRate) => {
    setEditingRate(rate);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (
    payload: IndexRatePayload,
    editingId?: string,
  ) => {
    if (editingId) {
      await updateRate(editingId, payload);
    } else {
      await createRate(payload);
    }
  };

  const promptDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteRate(deleteId);
      setDeleteId(null);
    } catch {
      alert("Brisanje nije uspelo.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader
        title="Referentne stope"
        description="Upravljanje Euriborom i drugim referentnim stopama."
        buttonText="+ Nova stopa"
        onButtonClick={handleOpenCreateModal}
      />

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-500">Učitavanje...</div>
      ) : (
        <IndexRateTable
          rates={rates}
          onEdit={handleOpenEditModal}
          onDelete={promptDelete}
        />
      )}

      <IndexRateModal
        key={isModalOpen ? (editingRate?.id ?? "new") : "closed"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleFormSubmit}
        editingRate={editingRate}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        title="Brisanje referentne stope"
        message="Da li ste sigurni da želite da obrišete ovu referentnu stopu? Ova akcija se ne može opozvati."
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
