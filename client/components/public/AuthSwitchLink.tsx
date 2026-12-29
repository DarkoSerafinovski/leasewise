"use client";

import Link from "next/link";
import { useReturnPath } from "./useReturnPath";

/** Prelaz između prijave i registracije koji pamti stranicu za povratak. */
export function AuthSwitchLink({
  href,
  children,
}: {
  href: "/login" | "/register";
  children: React.ReactNode;
}) {
  const returnPath = useReturnPath();
  return (
    <Link
      href={
        returnPath
          ? `${href}?callbackUrl=${encodeURIComponent(returnPath)}`
          : href
      }
    >
      {children}
    </Link>
  );
}
