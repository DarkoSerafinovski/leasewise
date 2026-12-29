import Link from "next/link";
import styles from "../page/landing.module.css";

/** Ulaz za posetioca koji još nije izabrao vozilo. */
export function AffordabilityLink() {
  return (
    <section className={styles.kinds}>
      <div className={`${styles.inner} ${styles.afford}`}>
        <div>
          <h2>Ne znate koji auto možete?</h2>
          <p>
            Recite koliko imate ušteđeno i koliko mesečno možete da izdvojite.
            Pokazaćemo vam vozila koja se u to uklapaju, a za ostala koliko vam
            nedostaje.
          </p>
        </div>
        <Link href="/koji-auto" className={styles.button}>
          Pogledajte koja možete
        </Link>
      </div>
    </section>
  );
}
