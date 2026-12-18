// app/(leasewise)/admin/providers/_providers-features/components/ProviderModal.tsx
import { useState } from "react";
import axios from "axios";
import { Building2, Globe, Link2 } from "lucide-react";
import { Provider, ProviderPayload } from "../hooks/useProviders";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface ProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (payload: ProviderPayload, editingId?: string) => Promise<void>;
  editingProvider: Provider | null;
}

export function ProviderModal({
  isOpen,
  onClose,
  onSuccess,
  editingProvider,
}: ProviderModalProps) {
  const [name, setName] = useState<string>(editingProvider?.name || "");
  const [logoUrl, setLogoUrl] = useState<string>(
    editingProvider?.logo_url || "",
  );
  const [website, setWebsite] = useState<string>(
    editingProvider?.website || "",
  );

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      await onSuccess(
        {
          name,
          logo_url: logoUrl.trim() || undefined,
          website: website.trim() || undefined,
        },
        editingProvider?.id,
      );
      setName("");
      setLogoUrl("");
      setWebsite("");
      onClose();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const rawMessage = err.response?.data?.message;
        setFormError(
          Array.isArray(rawMessage)
            ? rawMessage[0]
            : rawMessage || "Došlo je do greške.",
        );
      } else {
        setFormError("Došlo je do neočekivane greške.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#0a0f1d] border border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-white">
            {editingProvider ? "Izmena provajdera" : "Novi provajder"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-sm font-semibold transition-colors"
          >
            ✕
          </button>
        </div>

        {formError && (
          <div className="bg-red-950/50 border border-red-800 text-red-400 p-3 rounded-xl mb-4 text-xs">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Naziv banke"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="npr. OTP Banka"
            icon={Building2}
          />

          <Input
            label="Logo URL (opciono)"
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://primer.com/logo.png"
            icon={Link2}
          />

          <Input
            label="Website (opciono)"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://www.banka.rs"
            icon={Globe}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Otkaži
            </Button>
            <Button type="submit" size="sm" isLoading={submitting}>
              Sačuvaj
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
