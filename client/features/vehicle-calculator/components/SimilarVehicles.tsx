import Link from "next/link";
import { VehicleScene } from "@/features/assets-catalog/components/VehicleScene";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import type { OfferTerms } from "@/features/eligible-products/types/product";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import type { SimilarVehicle } from "../types/similar-vehicle";
import styles from "../page/calculator.module.css";

export const SIMILAR_VEHICLES_ID = "slicna-vozila";

interface SimilarVehiclesProps {
  vehicles: SimilarVehicle[];
  terms: OfferTerms;
}

/** Od procene do simulacije: vozilo iz kataloga uz isto učešće i rok. */
export function SimilarVehicles({ vehicles, terms }: SimilarVehiclesProps) {
  return (
    <section
      id={SIMILAR_VEHICLES_ID}
      className={styles.similar}
      aria-labelledby="similar-title"
    >
      <h2 id="similar-title">Vozila slična vašem</h2>
      <p className={styles.note}>
        Izaberite jedno, pa uporedite ponude banaka i pokrenite simulaciju.
        Prenosimo vaše učešće od {formatPercent(terms.downPaymentPct)} i rok od{" "}
        {formatMonths(terms.tenureMonths)}.
      </p>
      <ul className={styles.vehicles}>
        {vehicles.map(({ id, vehicle, total_price, currency }) => (
          <li key={id}>
            <Link
              href={`/assets/${id}/financing?${toTermsQuery(terms)}`}
              prefetch={false}
              className={styles.vehicle}
            >
              <VehicleScene vehicle={vehicle} />
              <span className={styles.vehicleText}>
                <span>{vehicle.make}</span>{" "}
                <strong className={styles.vehicleModel}>{vehicle.model}</strong>{" "}
                <strong className={styles.vehiclePrice}>
                  {formatMoney(total_price, currency)}
                </strong>{" "}
                <span className={styles.vehicleAction}>Uporedite ponude</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
