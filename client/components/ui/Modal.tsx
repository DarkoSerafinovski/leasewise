"use client";

import { useEffect, useId, useRef } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Prozor preko strane. Prikazuje se samo dok je otvoren (`{isOpen && <Modal>}`);
 * fokus, Escape i pozadinu rešava `<dialog>`.
 */
export function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto border-2 border-foreground bg-card text-foreground backdrop:bg-overlay"
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7">
        <h2
          id={titleId}
          className="text-3xl leading-none font-extrabold tracking-tight text-balance sm:text-4xl"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Zatvori"
          className="-mt-2 -mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-2xl hover:bg-accent"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className="px-5 pt-5 pb-6 sm:px-8 sm:pb-8">{children}</div>
    </dialog>
  );
}
