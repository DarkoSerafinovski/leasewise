import type { CarBody } from "@/components/public/Car";

export enum AssetType {
  VEHICLE = "vehicle",
  PROPERTY = "property",
}

export enum FuelType {
  PETROL = "petrol",
  DIESEL = "diesel",
  ELECTRIC = "electric",
  HYBRID = "hybrid",
}

export interface PropertyDetails {
  asset_id: string;
  sq_meters: string;
  location_zone: string;
  estimated_monthly_rent: string;
  annual_property_tax: string;
  year_built: number;
}

export interface VehicleDetails {
  asset_id: string;
  make: string;
  model: string;
  production_year: number;
  fuel_type: FuelType;
  body_type: CarBody;
}

export enum FeatureCategory {
  VEHICLE_EQUIPMENT = "vehicle_equipment",
  PROPERTY_FEATURE = "property_feature",
}

export interface Feature {
  id: number;
  name: string;
  category: FeatureCategory;
}

export interface AssetFeature {
  asset_id: string;
  feature_id: number;
  feature: Feature;
  price_impact: string;
}

export interface MarketCategory {
  id: number;
  category_name: string;
  year_1_pct: number;
  category: AssetType;
  annual_avg_pct: number;
  is_appreciation: boolean;
}

export interface MaintenanceType {
  id: number;
  name: string;
  description: string;
}

export interface Maintenance {
  id: string;
  asset_id: string;
  maintenance_type_id: number;
  maintenanceType: MaintenanceType;
  frequency_months: number;
  estimated_cost: string;
}

export interface Insurance {
  id: string;
  asset_id: string;
  insurance_type: string;
  annual_premium: string;
}

export interface Asset {
  id: string;
  name: string;
  base_price: string;
  currency: string;
  asset_type: AssetType;
  vehicle: VehicleDetails | null;
  property: PropertyDetails | null;
  assetFeatures: AssetFeature[];
  market_category_id: number;
  total_price: number;
}

// Prošireni model za stranicu detalja /assets/[id]
export interface AssetDetails extends Asset {
  marketCategory: MarketCategory;
  maintenances: Maintenance[];
  insurances: Insurance[];
}

export interface GetAssetsFilterParams {
  type?: AssetType;
  minPrice?: number;
  maxPrice?: number;
  currency?: string;
  make?: string;
  model?: string;
  minYear?: number;
  maxYear?: number;
  fuelTypes?: FuelType[];
  bodyTypes?: CarBody[];
  minSqMeters?: number;
  maxSqMeters?: number;
  locationZone?: string;
  minRent?: number;
  maxRent?: number;
  minTax?: number;
  maxTax?: number;
  minYearBuilt?: number;
  maxYearBuilt?: number;
  page?: number;
  per_page?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface AssetsResponse {
  data: Asset[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
  };
}

export interface ValuationResponse {
  assetName: string;
  calculationDate: string;
  targetYear: number;
  baseValue: number;
  projectedValue: number;
  diff: {
    amount: number;
    percentage: number;
    isAppreciation: boolean;
  };
  factors: {
    appliedMaintenanceBonus: boolean;
    category: string;
  };
}

export interface TcoResponse {
  summary: {
    asset_name: string;
    period_years: number;
    total_tco: number;
    monthly_avg: number;
  };
  value_projection: {
    initial_value: number;
    future_value: number;
    depreciation_loss: number;
    loss_percentage: number;
  };
  operating_costs: {
    total_maintenance_and_insurance: number;
    monthly_holding_cost: number;
  };
  factors: {
    maintenance_bonus_applied: boolean;
    market_category: string;
  };
}
