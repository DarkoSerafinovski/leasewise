import Link from "next/link";
import styles from "../page/landing.module.css";

const KINDS = [
  {
    name: "Kredit ili lizing",
    text: "Izaberete vozilo, učešće, rok i ponudu iz kataloga.",
    results: [
      "Mesečna rata i ukupna kamata",
      "Trošak držanja i vrednost auta na kraju",
      "Poređenje sa plaćanjem u kešu",
      "Provera da li rata odgovara vašim prihodima",
    ],
  },
  {
    name: "Self-funding",
    text: "Novac koji biste dali za auto uložite u portfolio, a rate se plaćaju iz njega.",
    results: [
      "Verovatnoća da portfolio pokrije sve rate",
      "1.000 mogućih kretanja tržišta",
      "Šta biva kod pada tržišta, rasta kamate ili pada prihoda",
      "Mesec u kom bi novac mogao da nestane",
    ],
  },
];

export function SimulationKinds() {
  return (
    <section className={styles.kinds}>
      <div className={styles.inner}>
        <h2>Dve simulacije za isti auto</h2>
        <div className={styles.kindsGrid}>
          {KINDS.map(({ name, text, results }) => (
            <article key={name}>
              <h3>{name}</h3>
              <p>{text}</p>
              <ul>
                {results.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className={styles.kindsEnd}>
          <p>
            Rezultat ostaje sačuvan na nalogu. Možete da ga preuzmete kao PDF,
            uz tumačenje koje piše AI.
          </p>
          <Link href="/assets" prefetch={false} className={styles.button}>
            Izaberite vozilo
          </Link>
        </div>
        <p className={styles.aside}>
          Zanima vas samo trošak vožnje?{" "}
          <Link href="/kalkulator">Kalkulator</Link> radi i bez naloga.
        </p>
      </div>
    </section>
  );
}
