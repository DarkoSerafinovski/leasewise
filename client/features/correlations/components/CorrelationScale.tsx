import styles from "./correlation-scale.module.css";

/** Položaj koeficijenta između -1 (suprotno) i 1 (isto), od nule u sredini. */
export function CorrelationScale({ value }: { value: number }) {
  const width = `${Math.abs(value) * 50}%`;

  return (
    <span aria-hidden="true" className={styles.scale}>
      <span
        className={styles.fill}
        style={value < 0 ? { right: "50%", width } : { left: "50%", width }}
      />
      <span className={styles.zero} />
    </span>
  );
}
