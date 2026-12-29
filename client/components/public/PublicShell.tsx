import styles from "./public.module.css";

interface PublicShellProps {
  children: React.ReactNode;
  tone?: "sun" | "paper";
}

/** Boje i podnožje javnih stranica. Gornja traka je zajednička (`Navbar`). */
export function PublicShell({ children, tone = "sun" }: PublicShellProps) {
  return (
    <div className={styles.shell} data-tone={tone}>
      {children}
      <footer className={styles.footer}>
        <strong>Leasewise</strong>
        <p>
          Obračuni služe za poređenje i nisu ponuda ni finansijski savet. Prinos
          ulaganja nije zagarantovan.
        </p>
      </footer>
    </div>
  );
}
