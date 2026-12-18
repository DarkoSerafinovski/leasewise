// hooks/useProviders.ts
import { api } from "@/lib/api";
import { useState, useCallback } from "react";

export interface Provider {
  id: string;
  name: string;
  logo_url?: string;
  website?: string;
}

export type ProviderPayload = {
  name: string;
  logo_url?: string;
  website?: string;
};

export function useProviders() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Provider[]>("/providers");
      setProviders(response.data);
    } catch {
      setError("Neuspešno učitavanje provajdera.");
    } finally {
      setLoading(false);
    }
  }, []);

  const createProvider = async (payload: ProviderPayload) => {
    const response = await api.post<Provider>("/providers", payload);
    setProviders((prev) => [...prev, response.data]);
  };

  const updateProvider = async (id: string, payload: ProviderPayload) => {
    const response = await api.patch<Provider>(`/providers/${id}`, payload);
    setProviders((prev) =>
      prev.map((item) => (item.id === id ? response.data : item)),
    );
  };

  const deleteProvider = async (id: string) => {
    await api.delete(`/providers/${id}`);
    setProviders((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    providers,
    loading,
    error,
    fetchProviders,
    createProvider,
    updateProvider,
    deleteProvider,
  };
}
