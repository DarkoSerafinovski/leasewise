import type { CarBody } from "@/components/public/Car";

export type AssetType = "property" | "vehicle" | "";
export type FuelType = "" | "petrol" | "diesel" | "electric" | "hybrid";

export interface AssetFormData {
  name: string;
  base_price: number | "";
  currency: string;
  asset_type: AssetType;
  market_category_id: number | "";
  property: {
    sq_meters: number | "";
    location_zone: string;
    estimated_monthly_rent: number | "";
    annual_property_tax: number | "";
  };
  vehicle: {
    make: string;
    model: string;
    production_year: number | "";
    fuel_type: FuelType;
    body_type: CarBody | "";
  };
  assetFeatures: Array<{
    feature_id: number | "";
    price_impact: number | "";
  }>;
  maintenances: Array<{
    maintenance_type_id: number | "";
    frequency_months: number | "";
    estimated_cost: number | "";
  }>;
  insurances: Array<{
    insurance_type: string;
    annual_premium: number | "";
  }>;
}

// Interfejs za props prvog koraka (Asset Details)
export interface AssetDetailsStepProps {
  name: string;
  asset_type: AssetType;
  base_price: number | "";
  currency: string;
  market_category_id: number | "";
  onChange: <K extends keyof AssetFormData>(
    field: K,
    value: AssetFormData[K],
  ) => void;
}

export interface VehicleData {
  make: string;
  model: string;
  production_year: number | "";
  fuel_type: FuelType;
  body_type: CarBody | "";
}

export interface VehicleDetailsProps {
  vehicle: VehicleData;
  onChange: <K extends keyof AssetFormData>(
    field: K,
    value: AssetFormData[K],
  ) => void;
}

export interface PropertyData {
  sq_meters: number | "";
  location_zone: string;
  estimated_monthly_rent: number | "";
  annual_property_tax: number | "";
}

export interface PropertyDetailsProps {
  property: PropertyData;
  onChange: <K extends keyof AssetFormData>(
    field: K,
    value: AssetFormData[K],
  ) => void;
}

export interface AssetFeatureItem {
  feature_id: number | "";
  price_impact: number | "";
}

export interface AssetFeaturesStepProps {
  assetFeatures: AssetFeatureItem[];
  asset_type: string;
  currency: string;
  onChange: (field: "assetFeatures", value: AssetFeatureItem[]) => void;
}
