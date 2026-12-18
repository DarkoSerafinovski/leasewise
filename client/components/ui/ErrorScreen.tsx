import React from "react";
import { Button } from "@/components/ui/Button";

interface ErrorScreenProps {
  error: string;
  onAction: () => void;
  title?: string;
  actionLabel?: string;
}

export const ErrorScreen: React.FC<ErrorScreenProps> = ({
  error,
  onAction,
  title = "Došlo je do greške",
  actionLabel = "Nazad",
}) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-red-400 px-4 text-center">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
        <p className="text-sm text-red-400/90 max-w-md">{error}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
};
