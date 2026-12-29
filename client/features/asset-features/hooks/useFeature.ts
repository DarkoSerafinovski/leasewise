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

  return {
    features,
    loading,
    error,
    fetchFeatures,
  };
};
