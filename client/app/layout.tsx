import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import Navbar from "@/components/shared/Navbar";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const onest = Onest({ subsets: ["latin", "latin-ext"] });
export const metadata: Metadata = {
  title: "Leasewise | Pametna simulacija lizinga i investicija",
  description:
    "Optimizujte svoj budžet, izračunajte TCO i uposlite preostali kapital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Klasu `dark` postavlja skripta pre hydration-a, pa <html> namerno
    // odstupa od server HTML-a: suppressHydrationWarning važi samo za njega.
    <html lang="sr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${onest.className} bg-background text-foreground min-h-screen antialiased`}
      >
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              <Navbar />
              {children}
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
