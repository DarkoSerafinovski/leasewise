// app/(leasewise)/admin/providers/page.tsx
"use client";

import { useEffect, useState } from "react";

import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Provider, ProviderPayload, useProviders } from "../hooks/useProviders";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { ProviderTable } from "../components/ProviderTable";
import { ProviderModal } from "../components/ProviderModal";

export default function ProvidersView() {
  const {
    providers,
    loading,
    error,
    fetchProviders,
    createProvider,
    updateProvider,
    deleteProvider,
  } = useProviders();

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const handleOpenCreateModal = () => {
    setEditingProvider(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (provider: Provider) => {
    setEditingProvider(provider);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (
    payload: ProviderPayload,
    editingId?: string,
  ) => {
    if (editingId) {
      await updateProvider(editingId, payload);
    } else {
      await createProvider(payload);
    }
  };

  const promptDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteProvider(deleteId);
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
        title="Provajderi (Banke)"
        description="Upravljanje finansijskim institucijama i njihovim detaljima."
        buttonText="+ Novi provajder"
        onButtonClick={handleOpenCreateModal}
      />

      {error && (
        <div className="bg-red-950/50 border border-red-800 text-red-400 p-4 rounded-xl mb-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-500">Učitavanje...</div>
      ) : (
        <ProviderTable
          providers={providers}
          onEdit={handleOpenEditModal}
          onDelete={promptDelete}
        />
      )}

      <ProviderModal
        key={isModalOpen ? (editingProvider?.id ?? "new") : "closed"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleFormSubmit}
        editingProvider={editingProvider}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        title="Brisanje provajdera"
        message="Da li ste sigurni da želite da obrišete ovog provajdera? Ova akcija se ne može opozvati."
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
