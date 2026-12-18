import { api } from "@/lib/api";
import { useState } from "react";
import {
  UpdateBusinessDto,
  UpdateIndividualDto,
  UserProfileResponse,
} from "../types/profile";

export function useProfile() {
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data } = await api.get<UserProfileResponse>("/users/me");
      setProfile(data);
    } catch (err) {
      setError("Neuspelo učitavanje profila");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateIndividual = async (data: UpdateIndividualDto) => {
    setLoading(true);
    try {
      const response = await api.patch("/users/update/individual", data);
      return response.data;
    } catch (error: unknown) {
      console.error("Greska pri azuriranju individualnog profila: ", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateBusiness = async (data: UpdateBusinessDto) => {
    setLoading(true);
    try {
      const response = await api.patch("/users/update/business", data);
      return response.data;
    } catch (error: unknown) {
      console.error("Greska pri azuriranju biznis profila: ", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    profile,
    loading,
    error,
    updateIndividual,
    updateBusiness,
    fetchProfile,
    setProfile,
  };
}
