"use client";

import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Sidebar } from "../../components/shared/Sidebar";
import { hasSidebar } from "../../components/shared/navigation";
import dynamic from "next/dynamic";

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const showSidebar = hasSidebar(usePathname());

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center text-foreground">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
          <p className="text-xs font-bold text-muted-foreground">
            Učitavanje sesije...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background text-foreground flex">
      {showSidebar && <Sidebar />}

      <div
        className={`flex-1 flex flex-col min-w-0 ${showSidebar ? "md:pl-64" : ""}`}
      >
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div
            className={`mx-auto w-full animate-fade-in ${showSidebar ? "max-w-6xl" : "max-w-7xl"}`}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

// Sesija (korisnik iz localStorage) postoji samo u browseru, pa se zaštićeni
// deo renderuje samo na klijentu, bez hydration razlike.
const ClientOnlyShell = dynamic(() => Promise.resolve(ProtectedShell), {
  ssr: false,
});

// Next 16 proverava tip default exporta layout-a (`LayoutProps`), pa to mora
// biti obična komponenta, a ne rezultat `dynamic()`.
export default function LeasewiseLayout({ children }: LayoutProps<"/">) {
  return <ClientOnlyShell>{children}</ClientOnlyShell>;
}
