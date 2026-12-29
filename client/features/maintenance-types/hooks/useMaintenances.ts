"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { MaintenanceType } from "@/features/edit-asset/types/features";

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
  message?: string;
}

export const useMaintenanceTypes = () => {
  const [types, setTypes] = useState<MaintenanceType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTypes = async (target?: "vehicle" | "property") => {
    setLoading(true);
    setError(null);
    try {
      const query = target ? `?targetType=${target}` : "";
      const response = await api.get(`/maintenances/types${query}`);
      setTypes(response.data);
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom učitavanja tipova održavanja.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    types,
    loading,
    error,
    fetchTypes,
  };
};
