import { Car } from "./Car";
import { PublicShell } from "./PublicShell";
import styles from "./auth.module.css";

interface AuthLayoutProps {
  headline: string;
  text: string;
  /** Popunjenost forme od 0 do 1; auto toliko pređe puta. */
  progress: number;
  isLoading: boolean;
  isWide?: boolean;
  children: React.ReactNode;
}

/** Prijava i registracija: forma, a pored nje auto koji ide kako se ona popunjava. */
export function AuthLayout({
  headline,
  text,
  progress,
  isLoading,
  isWide = false,
  children,
}: AuthLayoutProps) {
  return (
    <PublicShell>
      <main className={styles.layout} data-wide={isWide}>
        <div className={styles.scene}>
          <div className={styles.story}>
            <p className={styles.headline}>{headline}</p>
            <p className={styles.text}>{text}</p>
          </div>
          <div className={styles.road}>
            <div
              className={styles.car}
              style={{ "--progress": progress } as React.CSSProperties}
            >
              <Car wheelAngle={progress * 1080} isMoving={isLoading} />
            </div>
          </div>
        </div>
        <section className={styles.panel}>{children}</section>
      </main>
    </PublicShell>
  );
}
