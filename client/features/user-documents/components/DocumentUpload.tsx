import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { useUploadDocument } from "@/features/documents/hooks/useDocuments";
import {
  DOCUMENT_UPLOAD_RULES,
  formatFileSize,
  validateDocumentFile,
  type DocumentType,
} from "@/features/documents/types/document";
import { getApiErrorMessage } from "@/lib/api-error";

/**
 * Izbor fajla, pa potvrda: poslat dokument se ne može povući ni zameniti dok ga
 * administrator ne proveri.
 */
export function DocumentUpload({
  type,
  isRetry,
}: {
  type: DocumentType;
  isRetry: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const upload = useUploadDocument();

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    // Isti fajl može ponovo da se izabere posle greške.
    event.target.value = "";
    if (!chosen) return;
    const error = validateDocumentFile(chosen);
    setFileError(error);
    setFile(error ? null : chosen);
    upload.reset();
  };

  const error =
    fileError ??
    (upload.error &&
      getApiErrorMessage(upload.error, "Slanje dokumenta nije uspelo."));

  return (
    <div className="sm:text-right">
      <input
        ref={inputRef}
        type="file"
        accept={DOCUMENT_UPLOAD_RULES.accept}
        onChange={chooseFile}
        aria-label={`Fajl za dokument ${type.name}`}
        className="hidden"
      />
      {file ? (
        <>
          <p className="font-semibold [overflow-wrap:anywhere]">
            {file.name}{" "}
            <span className="font-normal text-subtle">
              ({formatFileSize(file.size)})
            </span>
          </p>
          <div className="mt-3 flex flex-wrap gap-3 sm:justify-end">
            <Button
              isLoading={upload.isPending}
              onClick={() => upload.mutate({ typeId: type.id, file })}
            >
              Pošaljite
            </Button>
            <Button
              variant="outline"
              disabled={upload.isPending}
              onClick={() => {
                setFile(null);
                upload.reset();
              }}
            >
              Odustanite
            </Button>
          </div>
        </>
      ) : (
        <Button
          variant={type.is_mandatory ? "primary" : "outline"}
          aria-label={`Izaberite fajl, ${type.name}`}
          onClick={() => inputRef.current?.click()}
          className="sm:ml-auto"
        >
          {isRetry ? "Izaberite nov fajl" : "Izaberite fajl"}
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
