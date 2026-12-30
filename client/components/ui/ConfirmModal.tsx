import { Button } from "./Button";
import { Modal } from "./Modal";

interface ConfirmModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  /** Prikazuje se u prozoru, jer je ostatak strane tada prekriven. */
  error?: string | null;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  title = "Brisanje",
  message = "Da li ste sigurni da želite da obrišete ovu stavku? Ova akcija se ne može opozvati.",
  error,
  confirmLabel = "Obrišite",
  onConfirm,
  onClose,
  isLoading = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-lg">{message}</p>
      {error && (
        <p role="alert" className="mt-4 font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          type="button"
          variant="danger"
          onClick={onConfirm}
          isLoading={isLoading}
        >
          {confirmLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isLoading}
        >
          Odustanite
        </Button>
      </div>
    </Modal>
  );
}
