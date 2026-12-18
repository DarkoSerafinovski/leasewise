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
      const query = target ? `?target=${target}` : "";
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

  const addType = async (dto: {
    name: string;
    target_type?: string;
    description?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/maintenances/types", dto);
      setTypes((prev) => [...prev, response.data]);
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom kreiranja tipa održavanja.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const updateType = async (
    id: string | number,
    dto: { name?: string; target_type?: string; description?: string },
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/maintenances/types/${id}`, dto);
      setTypes((prev) =>
        prev.map((item) => (item.id === id ? response.data : item)),
      );
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom izmene tipa održavanja.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const removeType = async (id: string | number) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/maintenances/types/${id}`);
      setTypes((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom brisanja tipa održavanja.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    types,
    setTypes,
    loading,
    error,
    fetchTypes,
    addType,
    updateType,
    removeType,
  };
};
