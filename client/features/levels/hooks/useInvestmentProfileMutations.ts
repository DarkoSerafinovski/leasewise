import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { AxiosError } from "axios";

interface CreateRiskDto {
  name: string;
  max_risk_score: number;
  description?: string;
}

interface CreateExperienceDto {
  name: string;
  access_level: number;
}

interface ApiErrorResponse {
  message?: string;
}

export function useInvestmentProfileMutations() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const getErrorMessage = (err: unknown, defaultMessage: string): string => {
    if (err instanceof AxiosError) {
      const data = err.response?.data as ApiErrorResponse;
      return data?.message || defaultMessage;
    }
    if (err instanceof Error) {
      return err.message;
    }
    return defaultMessage;
  };

  const createRiskLevel = async (dto: CreateRiskDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/investment-profiles/risks", dto);
      router.refresh();
      return response.data;
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Greška pri kreiranju nivoa rizika.",
      );
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateRiskLevel = async (id: number, dto: Partial<CreateRiskDto>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(
        `/investment-profiles/risk-levels/${id}`,
        dto,
      );
      router.refresh();
      return response.data;
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Greška pri ažuriranju nivoa rizika.",
      );
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteRiskLevel = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.delete(
        `/investment-profiles/risk-levels/${id}`,
      );
      router.refresh();
      return response.data;
    } catch (err: unknown) {
      const message = getErrorMessage(err, "Greška pri brisanju nivoa rizika.");
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createExperienceLevel = async (dto: CreateExperienceDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/investment-profiles/experiences", dto);
      router.refresh();
      return response.data;
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Greška pri kreiranju nivoa iskustva.",
      );
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateExperienceLevel = async (
    id: number,
    dto: Partial<CreateExperienceDto>,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(
        `/investment-profiles/experience-levels/${id}`,
        dto,
      );
      router.refresh();
      return response.data;
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Greška pri ažuriranju nivoa iskustva.",
      );
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteExperienceLevel = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.delete(
        `/investment-profiles/experience-levels/${id}`,
      );
      router.refresh();
      return response.data;
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Greška pri brisanju nivoa iskustva.",
      );
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createRiskLevel,
    updateRiskLevel,
    deleteRiskLevel,
    createExperienceLevel,
    updateExperienceLevel,
    deleteExperienceLevel,
  };
}
