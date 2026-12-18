// components/admin/IndexRateModal.tsx
import { useState } from "react";
import axios from "axios";
import { TrendingUp, Percent } from "lucide-react";
import { IndexRate, IndexRatePayload } from "../hooks/useIndexRates";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface IndexRateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (payload: IndexRatePayload, editingId?: string) => Promise<void>;
  editingRate: IndexRate | null;
}

export function IndexRateModal({
  isOpen,
  onClose,
  onSuccess,
  editingRate,
}: IndexRateModalProps) {
  const [name, setName] = useState<string>(editingRate?.name || "");
  const [currentValue, setCurrentValue] = useState<string>(
    editingRate ? String(editingRate.current_value) : "",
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
          current_value: parseFloat(currentValue),
        },
        editingRate?.id,
      );
      setName("");
      setCurrentValue("");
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
            {editingRate ? "Izmena referentne stope" : "Nova referentna stopa"}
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
            label="Naziv"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="npr. 3M EURIBOR"
            icon={TrendingUp}
          />

          <Input
            label="Trenutna vrednost (%)"
            type="number"
            step="0.001"
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            required
            placeholder="npr. 3.250"
            icon={Percent}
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
