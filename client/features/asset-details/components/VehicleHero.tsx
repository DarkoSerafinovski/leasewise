import Link from "next/link";
import { Car } from "@/components/public/Car";
import type { AssetDetails } from "@/features/assets-catalog/types/assets";
import scene from "@/features/assets-catalog/components/vehicle-scene.module.css";
import { BODY_TYPE_LABELS, formatFuelType, formatMoney } from "@/lib/format";
import styles from "./vehicle-hero.module.css";

interface VehicleHeroProps {
  asset: AssetDetails;
  isAdmin: boolean;
}

/** Zaglavlje vozila u bojama njegovog goriva, kao na kartici u katalogu. */
export function VehicleHero({ asset, isAdmin }: VehicleHeroProps) {
  const { vehicle, assetFeatures, currency } = asset;
  const hasExtras = assetFeatures?.length > 0;

  return (
    <section
      className={`${scene.scene} ${styles.hero}`}
      data-fuel={vehicle?.fuel_type}
    >
      <div className={styles.info}>
        <h1>
          {vehicle ? (
            <>
              <span className="block text-xl font-semibold">
                {vehicle.make}
              </span>{" "}
              <span className={styles.model}>{vehicle.model}</span>
            </>
          ) : (
            asset.name
          )}
        </h1>
        {vehicle && (
          <p className="mt-2 text-lg">
            {BODY_TYPE_LABELS[vehicle.body_type]},{" "}
            {formatFuelType(vehicle.fuel_type).toLowerCase()},{" "}
            {vehicle.production_year}.
          </p>
        )}
        <p className={styles.price}>
          {formatMoney(asset.total_price, currency)}
        </p>
        <p className="mt-1">
          {hasExtras
            ? `Osnovna cena ${formatMoney(asset.base_price, currency)} i dodatna oprema`
            : "Cena vozila"}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/assets/${asset.id}/financing`} className={styles.main}>
            Izaberite finansiranje
          </Link>
          {isAdmin && (
            <Link href={`/assets/${asset.id}/edit`} className={styles.second}>
              Izmenite vozilo
            </Link>
          )}
        </div>
      </div>
      <div className={styles.stage}>
        <Car body={vehicle?.body_type} viewBox="0 -60 1000 400" />
      </div>
    </section>
  );
}
