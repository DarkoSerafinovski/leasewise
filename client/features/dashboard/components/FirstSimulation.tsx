import Link from "next/link";
import { Car } from "@/components/public/Car";
import styles from "./dashboard.module.css";

/** Nov korisnik: prvi korak umesto praznih brojeva. */
export function FirstSimulation() {
  return (
    <section className={`band ${styles.stage}`}>
      <div className={styles.lead}>
        <h2 className="max-w-[16ch] text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
          Koje vozilo želite da platite pametnije?
        </h2>
        <p className="mt-4 max-w-[40ch] text-lg text-subtle">
          Izaberite ga, a mi ćemo uporediti keš, kredit ili lizing i
          self-funding.
        </p>
        <Link href="/assets" className={`mt-7 ${styles.action}`}>
          Izaberite vozilo
        </Link>
      </div>
      <div className={styles.road}>
        <Car body="hatchback" viewBox="0 -60 1000 400" />
      </div>
    </section>
  );
}
