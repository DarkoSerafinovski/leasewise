"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import type { ThemePreference } from "@/lib/theme";
import { useTheme } from "./useTheme";

const NEXT: Record<ThemePreference, ThemePreference> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const LABEL: Record<ThemePreference, string> = {
  light: "Svetla tema",
  dark: "Tamna tema",
  system: "Sistemska tema",
};

/** Ciklus svetla → tamna → sistemska; ikonica prikazuje trenutni izbor. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { preference, setPreference } = useTheme();
  const current = preference ?? "system";
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;
  const label = `${LABEL[current]} (klikni za: ${LABEL[NEXT[current]].toLowerCase()})`;

  return (
    <button
      type="button"
      onClick={() => setPreference(NEXT[current])}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${className}`}
    >
      {/* Pre hydration-a ikonica je nevidljiva (izbor je poznat tek u browseru). */}
      <Icon
        className={`h-4 w-4 ${preference === null ? "opacity-0" : ""}`}
        aria-hidden
      />
    </button>
  );
}
