"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useAuth, UserRole } from "@/context/AuthContext";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useNotifications } from "@/features/financing/hooks/useNotifications";
import { getNotificationPage } from "@/features/financing/notification-pages";
import { getHomePath, isClientRole } from "@/lib/roles";
import { MobileMenu } from "./MobileMenu";
import { getMainLinks, isPartnerPage } from "./navigation";

const emptySubscribe = () => () => {};

/** Jedina gornja traka: ista na javnim stranicama i na nalogu. */
export default function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();

  // Sesija postoji samo u browseru, pa se do hydration-a prikazuje kao gost.
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isSignedIn = isMounted && isAuthenticated;
  const role = isSignedIn ? user?.role : undefined;
  const isAdmin = role === UserRole.ADMIN;
  const hasNotifications = isClientRole(role) || role === UserRole.PARTNER;
  const { data: notifications } = useNotifications({
    enabled: hasNotifications,
  });
  const unread = hasNotifications ? (notifications?.unread ?? 0) : 0;
  const newest = notifications?.items.find(({ isRead }) => !isRead);

  if (isPartnerPage(pathname)) return null;

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center gap-1 bg-header px-4 text-header-foreground sm:gap-4 sm:px-6">
      <Link
        href="/"
        className="mr-auto text-2xl font-extrabold tracking-tight md:mr-8"
      >
        Leasewise
      </Link>

      <nav
        aria-label="Glavni meni"
        className="mr-auto hidden items-center gap-7 md:flex"
      >
        {getMainLinks(role).map(({ name, href }) => (
          <Link
            key={href}
            href={href}
            // Preusmerenje na prijavu ne sme da ostane u kešu posle prijave.
            prefetch={false}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className="py-2 font-semibold decoration-2 underline-offset-[6px] hover:underline aria-[current]:underline"
          >
            {name}
          </Link>
        ))}
      </nav>

      <ThemeToggle className="h-11! w-11! border-transparent! bg-transparent! text-current! hover:bg-header-hover!" />

      {isSignedIn ? (
        <>
          {unread > 0 && (
            <Link
              href={getNotificationPage(newest, role).href}
              prefetch={false}
              aria-label={`Nova obaveštenja: ${unread}`}
              title="Nova obaveštenja"
              className="flex h-11 items-center gap-1 px-2 font-bold hover:bg-header-hover"
            >
              <Bell className="h-5 w-5" aria-hidden />
              {unread}
            </Link>
          )}
          <Link
            href={getHomePath(role)}
            prefetch={false}
            title={user?.email}
            className="hidden h-11 max-w-56 items-center bg-header-foreground px-4 font-bold text-header sm:flex"
          >
            <span className="truncate">
              {isAdmin ? "Admin panel" : user?.name || "Moj nalog"}
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-label="Odjavi se"
            title="Odjavi se"
            className="flex h-11 w-11 cursor-pointer items-center justify-center hover:bg-header-hover disabled:opacity-50"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </>
      ) : (
        <Link
          href="/login"
          prefetch={false}
          className="flex h-11 items-center bg-header-foreground px-4 font-bold text-header"
        >
          Prijava
        </Link>
      )}
      <MobileMenu role={role} isSignedIn={isSignedIn} />
    </header>
  );
}
