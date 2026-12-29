import { useState } from "react";
import { api } from "@/lib/api";
import { AssetFormData } from "../types/asset.types";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";

export const useCreateAsset = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createAsset = async (formData: AssetFormData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/assets/create", formData);
      await queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      return response.data;
    } catch (err: unknown) {
      let message = "Došlo je do greške prilikom unosa vozila.";

      if (axios.isAxiosError(err)) {
        console.error(
          "Backend validaciona greška (response.data):",
          err.response?.data,
        );
        const rawMessage = err.response?.data?.message;
        message =
          (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
          err.message ||
          message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createAsset,
    loading,
    error,
  };
};
