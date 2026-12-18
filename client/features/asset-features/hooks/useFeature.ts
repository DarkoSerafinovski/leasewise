"use client";

import { useState } from "react";
import { Feature } from "@/features/assets-catalog/types/assets";
import { api } from "@/lib/api";

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
  message?: string;
}

export const useFeatures = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFeatures = async (category?: string) => {
    setLoading(true);
    setError(null);
    try {
      const query = category ? `?category=${category}` : "";
      const response = await api.get(`/assets/features${query}`);
      setFeatures(response.data);
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;

      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom učitavanja karakteristika.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const createFeature = async (dto: { name: string; category: string }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/assets/features", dto);
      setFeatures((prev) => [...prev, response.data]);
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom kreiranja karakteristike.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const updateFeature = async (
    id: string | number,
    dto: { name?: string; category?: string },
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/assets/features/${id}`, dto);
      setFeatures((prev) =>
        prev.map((item) => (item.id === id ? response.data : item)),
      );
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom izmene karakteristike.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const removeFeature = async (id: string | number) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/assets/features/${id}`);
      setFeatures((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom brisanja karakteristike.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    features,
    setFeatures,
    loading,
    error,
    fetchFeatures,
    createFeature,
    updateFeature,
    removeFeature,
  };
};
