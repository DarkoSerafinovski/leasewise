"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import type { UserRole } from "@/context/AuthContext";
import { getMainLinks, getSidebarGroups, NavigationLink } from "./navigation";

interface MobileMenuProps {
  role: `${UserRole}` | undefined;
  isSignedIn: boolean;
}

/** Meni za ekrane uže od `md`, gde su bočni meni i linkovi u traci sakriveni. */
export function MobileMenu({ role, isSignedIn }: MobileMenuProps) {
  const pathname = usePathname();
  // Pamti se putanja na kojoj je meni otvoren, pa ga svaka navigacija zatvara.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const isOpen = openedAt === pathname;
  const close = () => setOpenedAt(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenedAt(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const renderLink = ({ name, href, icon: Icon }: NavigationLink) => {
    const isActive = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        prefetch={false}
        onClick={close}
        aria-current={isActive ? "page" : undefined}
        className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold border transition-colors ${
          isActive
            ? "bg-primary text-primary-foreground border-primary"
            : "text-body border-transparent hover:bg-accent hover:text-foreground"
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${isActive ? "" : "text-muted-foreground"}`}
        />
        {name}
      </Link>
    );
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpenedAt(isOpen ? null : pathname)}
        aria-label={isOpen ? "Zatvori meni" : "Otvori meni"}
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        className="flex h-11 w-11 items-center justify-center hover:bg-header-hover cursor-pointer"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {isOpen && (
        <div
          onClick={close}
          className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] bg-overlay"
        >
          <nav
            id="mobile-menu"
            aria-label="Glavni meni"
            onClick={(event) => event.stopPropagation()}
            className="max-h-full overflow-y-auto overscroll-contain bg-card border-b border-border p-4 space-y-1 shadow-xl"
          >
            {getMainLinks(role).map(renderLink)}
            {isSignedIn && (
              <>
                <hr className="my-2 border-border" />
                {getSidebarGroups(role).map(({ title, links }) => (
                  <div key={title ?? ""}>
                    {title && (
                      <h2 className="px-3 pt-4 pb-1 text-sm font-semibold text-subtle">
                        {title}
                      </h2>
                    )}
                    {links.map(renderLink)}
                  </div>
                ))}
              </>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
