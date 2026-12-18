export interface AssetFeature {
  id: number;
  name: string;
  category: string;
}

export interface MaintenanceType {
  id: number;
  name: string;
  target_type: string;
  description: string;
}
export interface MarketCategory {
  id: number;
  category_name: string;
  category: string;
  year_1_pct: string;
  annual_avg_pct: string;
  is_appreciation: boolean;
}
