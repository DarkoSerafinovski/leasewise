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

  return {
    providers,
    loading,
    error,
    fetchProviders,
  };
}
