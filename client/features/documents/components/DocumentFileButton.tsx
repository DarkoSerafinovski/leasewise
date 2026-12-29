"use client";

import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { openDocumentFile } from "../api/document-file";

interface DocumentFileButtonProps {
  documentId: string;
  label?: string;
  className?: string;
}

/**
 * Otvara fajl dokumenta kroz autentifikovan zahtev (zamenjuje stare
 * `<a href={file_url}>` linkove koji su vodili na nepostojeće putanje).
 */
export function DocumentFileButton({
  documentId,
  label,
  className,
}: DocumentFileButtonProps) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setOpening(true);
    setError(null);
    try {
      await openDocumentFile(documentId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fajl nije dostupan.");
    } finally {
      setOpening(false);
    }
  };

  const Icon = opening ? Loader2 : ExternalLink;

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={opening}
        title="Otvori fajl"
        aria-label={label ?? "Otvori fajl"}
        className={
          className ??
          "inline-flex items-center gap-1.5 p-1.5 rounded-lg bg-card border border-border text-subtle text-xs font-semibold hover:text-info hover:border-info-border hover:bg-info-soft transition-colors disabled:opacity-60 cursor-pointer"
        }
      >
        <Icon className={`h-3.5 w-3.5 ${opening ? "animate-spin" : ""}`} />
        {label && <span>{label}</span>}
      </button>
      {error && (
        <span role="alert" className="text-xs font-semibold text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
