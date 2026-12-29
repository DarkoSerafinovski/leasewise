import { useState } from "react";
import { MaintenanceType } from "../types/features";
import { api } from "@/lib/api";
import {
  AssetDetails,
  Feature,
  MarketCategory,
} from "@/features/assets-catalog/types/assets";

export function useEditData() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [maintenanceTypes, setMaintenanceTypes] = useState<MaintenanceType[]>(
    [],
  );
  const [marketCategories, setMarketCategories] = useState<MarketCategory[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFeatures = async (category: string): Promise<Feature[]> => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await api.get<Feature[]>("/assets/features", {
        params: { category },
      });

      setFeatures(data);
      return data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Došlo je do greške.";
      setError(errorMessage);
      setFeatures([]);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchMaintenanceTypes = async (
    target: string,
  ): Promise<MaintenanceType[]> => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await api.get<MaintenanceType[]>("/maintenances/types", {
        params: { targetType: target },
      });

      setMaintenanceTypes(data);
      return data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Došlo je do greške.";
      setError(errorMessage);
      setMaintenanceTypes([]);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchMarketCategories = async (
    category: string,
  ): Promise<MarketCategory[]> => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await api.get<MarketCategory[]>("/market/categories", {
        params: { category },
      });

      setMarketCategories(data);
      return data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Došlo je do greške.";
      setError(errorMessage);
      setMarketCategories([]);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Šalje ceo formData na backend putem PATCH zahteva radi ažuriranja aseta i svih relacija.
   */
  const updateAsset = async (
    id: string,
    formData: AssetDetails,
  ): Promise<AssetDetails> => {
    try {
      setLoading(true);
      setError(null);

      // Pripremamo payload u skladu sa onim što UpdateAssetDto očekuje
      const payload = {
        name: formData.name,
        base_price:
          formData.base_price !== undefined
            ? Number(formData.base_price)
            : undefined,
        currency: formData.currency,
        asset_type: formData.asset_type,
        market_category_id: formData.market_category_id,
        property:
          formData.asset_type === "property" && formData.property
            ? {
                sq_meters:
                  formData.property.sq_meters !== undefined
                    ? Number(formData.property.sq_meters)
                    : undefined,
                location_zone: formData.property.location_zone,
                estimated_monthly_rent:
                  formData.property.estimated_monthly_rent !== undefined
                    ? Number(formData.property.estimated_monthly_rent)
                    : undefined,
                annual_property_tax:
                  formData.property.annual_property_tax !== undefined
                    ? Number(formData.property.annual_property_tax)
                    : undefined,
              }
            : undefined,
        vehicle:
          formData.asset_type === "vehicle" && formData.vehicle
            ? {
                make: formData.vehicle.make,
                model: formData.vehicle.model,
                production_year:
                  formData.vehicle.production_year !== undefined
                    ? Number(formData.vehicle.production_year)
                    : undefined,
                fuel_type: formData.vehicle.fuel_type,
                body_type: formData.vehicle.body_type,
              }
            : undefined,
        assetFeatures: formData.assetFeatures?.map((af) => ({
          feature_id: af.feature_id,
          price_impact: Number(af.price_impact),
        })),
        maintenances: formData.maintenances?.map((m) => ({
          id: m.id,
          maintenance_type_id: m.maintenance_type_id,
          frequency_months: Number(m.frequency_months),
          estimated_cost: Number(m.estimated_cost),
        })),
        insurances: formData.insurances?.map((i) => ({
          id: i.id,
          insurance_type: i.insurance_type,
          annual_premium: Number(i.annual_premium),
        })),
      };

      const { data } = await api.patch<AssetDetails>(`/assets/${id}`, payload);
      return data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom čuvanja.";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    features,
    maintenanceTypes,
    marketCategories,
    loading,
    error,
    fetchFeatures,
    fetchMaintenanceTypes,
    fetchMarketCategories,
    updateAsset,
  };
}
