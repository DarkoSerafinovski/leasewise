"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getSidebarGroups } from "./navigation";

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside className="fixed top-16 left-0 z-20 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-border bg-card py-6 md:block">
      <nav aria-label="Moj nalog">
        {getSidebarGroups(user?.role).map(({ title, links }) => (
          <div key={title ?? ""} className="not-first:mt-5">
            {title && (
              <h2 className="px-6 pb-1 text-sm font-semibold text-subtle">
                {title}
              </h2>
            )}
            {links.map(({ name, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex min-h-11 items-center gap-3 px-6 font-semibold text-body hover:bg-accent hover:text-foreground aria-[current]:bg-primary aria-[current]:text-primary-foreground"
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {name}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
