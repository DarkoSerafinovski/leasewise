import { useState } from "react";
import { api } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-error";
import type { AssetDetails } from "../types/assets";

/** Vozilo za formu izmene: uvek sveže sa servera, bez keša. */
export function useAssets() {
  const [selectedAsset, setSelectedAsset] = useState<AssetDetails | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const fetchAssetById = async (id: string) => {
    setDetailError(null);
    try {
      const { data } = await api.get<AssetDetails>(`/assets/${id}`);
      setSelectedAsset(data);
    } catch (error) {
      setDetailError(
        getApiErrorMessage(error, "Vozilo trenutno nije dostupno."),
      );
    }
  };

  return { selectedAsset, detailError, fetchAssetById };
}
