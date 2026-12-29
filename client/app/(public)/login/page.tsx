import LoginForm from "@/features/login/page/LoginForm";

/** Zašto prijava preko Google-a nije uspela (`google.controller.ts`). */
const GOOGLE_ERRORS: Record<string, string> = {
  google: "Prijava preko Google-a nije uspela. Pokušajte ponovo.",
  lozinka: "Za ovaj nalog se prijavite emailom i lozinkom.",
  deaktiviran: "Vaš nalog je deaktiviran. Obratite se administratoru.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { lozinka, greska } = await searchParams;
  return (
    <LoginForm
      notice={
        lozinka === "promenjena"
          ? "Lozinka je promenjena, a svi uređaji su odjavljeni. Prijavite se novom lozinkom."
          : undefined
      }
      googleError={
        typeof greska === "string" ? GOOGLE_ERRORS[greska] : undefined
      }
    />
  );
}
