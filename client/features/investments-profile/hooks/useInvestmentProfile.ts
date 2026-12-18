import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import {
  ExperienceLevel,
  InvestmentProfile,
  InvestmentProfileOptions,
  RiskTolerance,
} from "../types/investment-profile";
import { AxiosError } from "axios";

export function useInvestmentProfile() {
  const [profile, setProfile] = useState<InvestmentProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [riskLevels, setRiskLevels] = useState<RiskTolerance[]>([]);
  const [experienceLevels, setExperienceLevels] = useState<ExperienceLevel[]>(
    [],
  );
  const [isLoadingOptions, setIsLoadingOptions] = useState<boolean>(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      setLoading(true);
      const { data } = await api.get<InvestmentProfile>(
        "/investment-profiles/my",
      );
      console.log(data);
      setProfile(data);
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        if (err.response?.status === 404) {
          setProfile(null);
        } else {
          setError("Greška prilikom učitavanja investicionog profila.");
        }
      } else {
        setError("Došlo je do neočekivane greške.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    setIsLoadingOptions(true);
    setOptionsError(null);
    try {
      const { data } = await api.get<InvestmentProfileOptions>(
        "/investment-profiles/options",
      );
      setRiskLevels(data.risks || []);
      setExperienceLevels(data.experiences || []);
    } catch (err) {
      setError("Neuspelo učitavanje profila");
      console.error(err);
    } finally {
      setIsLoadingOptions(false);
    }
  };

  const saveProfile = async (data: {
    risk_tolerance_id: number;
    experience_level_id: number;
    preferred_asset_classes: string[];
  }) => {
    try {
      setLoading(true);
      setError(null);
      await api.post<InvestmentProfile>("/investment-profiles", data);
      await fetchProfile();
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        setError(
          err.response?.data?.message ||
            "Greška prilikom kreiranja investicionog profila.",
        );
      } else {
        setError("Došlo je do neočekivane greške.");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    profile,
    riskLevels,
    experienceLevels,
    loading,
    isLoadingOptions,
    error,
    optionsError,
    fetchProfile,
    fetchOptions,
    saveProfile,
  };
}
