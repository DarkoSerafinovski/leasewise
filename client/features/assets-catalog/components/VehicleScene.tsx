import { Car } from "@/components/public/Car";
import { formatFuelType } from "@/lib/format";
import type { VehicleDetails } from "../types/assets";
import styles from "./vehicle-scene.module.css";

interface VehicleSceneProps {
  vehicle:
    | (Pick<VehicleDetails, "body_type"> & {
        fuel_type: `${VehicleDetails["fuel_type"]}`;
        /** Prazno dok se novo vozilo unosi. */
        production_year: number | "";
      })
    | null;
  className?: string;
}

/** Nacrtano vozilo: podloga govori gorivo, a oblik karoseriju. */
export function VehicleScene({ vehicle, className = "" }: VehicleSceneProps) {
  return (
    <div
      className={`${styles.scene} ${className}`}
      data-fuel={vehicle?.fuel_type}
    >
      <p className={styles.labels}>
        <span>{vehicle && formatFuelType(vehicle.fuel_type)}</span>
        <span>{vehicle?.production_year}</span>
      </p>
      <div className={styles.road}>
        <div className={styles.car}>
          <Car body={vehicle?.body_type} viewBox="0 -60 1000 400" />
        </div>
      </div>
    </div>
  );
}
