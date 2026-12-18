import { useState } from "react";
import { api } from "@/lib/api";
import {
  Asset,
  GetAssetsFilterParams,
  AssetsResponse,
  AssetType,
  AssetDetails,
  ValuationResponse,
  TcoResponse,
} from "../types/assets";

export function useAssets(initialParams?: GetAssetsFilterParams) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, lastPage: 1 });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Stanja specifična za učitavanje detalja jednog asset-a
  const [selectedAsset, setSelectedAsset] = useState<AssetDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Stanja i funkcije za procenu vrednosti (amortizaciju)
  const [valuationData, setValuationData] = useState<ValuationResponse | null>(
    null,
  );
  const [valuationLoading, setValuationLoading] = useState<boolean>(false);
  const [valuationError, setValuationError] = useState<string | null>(null);

  // Stanja i funkcije za TCO
  const [tcoData, setTcoData] = useState<TcoResponse | null>(null);
  const [tcoLoading, setTcoLoading] = useState<boolean>(false);
  const [tcoError, setTcoError] = useState<string | null>(null);

  const [filters, setFilters] = useState<GetAssetsFilterParams>({
    page: 1,
    per_page: 9,
    sortBy: "base_price",
    sortOrder: "DESC",
    ...initialParams,
  });

  const fetchAssets = async (customFilters?: GetAssetsFilterParams) => {
    setLoading(true);
    setError(null);
    try {
      const activeFilters = customFilters || filters;
      const queryParams = new URLSearchParams();

      Object.entries(activeFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          if (Array.isArray(value)) {
            value.forEach((item) => queryParams.append(`${key}`, String(item)));
          } else {
            queryParams.append(key, String(value));
          }
        }
      });

      const response = await api.get<AssetsResponse>(
        `/assets?${queryParams.toString()}`,
      );

      const result = response.data;

      setAssets(result.data);
      setMeta(result.meta);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Greška prilikom učitavanja imovine.");
      } else {
        setError("Došlo je do neočekivane greške.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Funkcija za povlačenje detalja jednog asset-a po ID-ju
  const fetchAssetById = async (id: string): Promise<AssetDetails | null> => {
    setDetailLoading(true);
    setDetailError(null);
    try {
      const response = await api.get<AssetDetails>(`/assets/${id}`);
      setSelectedAsset(response.data);
      return response.data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Došlo je do neočekivane greške.";
      setDetailError(errorMessage);
      return null;
    } finally {
      setDetailLoading(false);
    }
  };

  // Funkcija za povlačenje procene vrednosti (amortizacije)
  const fetchAssetValuation = async (id: string, targetYear: number) => {
    setValuationLoading(true);
    setValuationError(null);
    try {
      const response = await api.get(
        `/market/valuation/${id}?targetYear=${targetYear}`,
      );
      setValuationData(response.data);
      return response.data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom procene vrednosti.";
      setValuationError(errorMessage);
      return null;
    } finally {
      setValuationLoading(false);
    }
  };

  // Funkcija za povlačenje TCO podataka
  const fetchAssetTco = async (id: string, years: number) => {
    setTcoLoading(true);
    setTcoError(null);
    try {
      const response = await api.get(`/maintenances/tco/${id}?years=${years}`);
      setTcoData(response.data);
      return response.data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom učitavanja TCO podataka.";
      setTcoError(errorMessage);
      return null;
    } finally {
      setTcoLoading(false);
    }
  };

  const updateFilters = (newFilters: Partial<GetAssetsFilterParams>) => {
    setFilters((prev) => {
      const updated = {
        ...prev,
        ...newFilters,
        page: newFilters.page !== undefined ? newFilters.page : 1,
      };

      fetchAssets(updated);
      return updated;
    });
  };

  const resetFilters = (targetCategory?: AssetType) => {
    setFilters({
      page: 1,
      sortBy: "base_price",
      sortOrder: "DESC",
      type: targetCategory,
      minPrice: undefined,
      maxPrice: undefined,
      currency: undefined,
      make: undefined,
      model: undefined,
      minYear: undefined,
      maxYear: undefined,
      fuelTypes: undefined,
      minSqMeters: undefined,
      maxSqMeters: undefined,
      locationZone: undefined,
      minRent: undefined,
      maxRent: undefined,
      minTax: undefined,
      maxTax: undefined,
    });
  };

  return {
    assets,
    meta,
    loading,
    error,
    filters,
    fetchAssets,
    updateFilters,
    resetFilters,
    selectedAsset,
    detailLoading,
    detailError,
    fetchAssetById,
    // Elementi za procenu vrednosti:
    valuationData,
    valuationLoading,
    valuationError,
    fetchAssetValuation,
    // Elementi za TCO:
    tcoData,
    tcoLoading,
    tcoError,
    fetchAssetTco,
  };
}
