import type { VehicleDetails } from "@/features/assets-catalog/types/assets";

export interface SimilarVehicle {
  id: string;
  total_price: number;
  currency: string;
  vehicle: VehicleDetails;
}
