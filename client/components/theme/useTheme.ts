"use client";

import { useSyncExternalStore } from "react";
import {
  readThemePreference,
  resolveTheme,
  setThemePreference,
  subscribeTheme,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/theme";

/**
 * Trenutna tema. Na serveru (i pri hydration-u) vraća `null`, pa komponente
 * koje zavise od teme ne prave razliku između server i klijent HTML-a.
 */
export function useTheme(): {
  preference: ThemePreference | null;
  resolved: ResolvedTheme | null;
  setPreference: (preference: ThemePreference) => void;
} {
  const preference = useSyncExternalStore(
    subscribeTheme,
    readThemePreference,
    () => null,
  );
  const resolved = useSyncExternalStore(
    subscribeTheme,
    () => resolveTheme(readThemePreference()),
    () => null,
  );
  return { preference, resolved, setPreference: setThemePreference };
}
