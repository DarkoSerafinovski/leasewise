export enum DocumentStatus {
  PENDING = "pending",
  VERIFIED = "verified",
  REJECTED = "rejected",
}

/** Kome je vrsta dokumenta namenjena. */
export type DocumentAudience = "all" | "individual" | "business";

export interface DocumentType {
  id: number;
  name: string;
  code: string;
  is_mandatory: boolean;
  /** Odobren dokument potvrđuje prihod sa profila. */
  proves_income: boolean;
  audience: DocumentAudience;
}

/** Dokument korisnika kako ga vraća backend (`/documents/my`, `/documents/user/:id`). */
export interface UserDocument {
  id: string;
  user_id: string;
  doc_type_id: number;
  /** Interni ključ u skladištu, nije URL: fajl se otvara preko `openDocumentFile`. */
  file_url: string;
  original_name?: string | null;
  mime_type?: string | null;
  size_bytes?: number | null;
  status: DocumentStatus;
  rejection_reason: string | null;
  uploaded_at: string;
  type?: DocumentType;
}

export interface DocumentOwner {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
}

/** Dokument na čekanju za admin pregled (`/documents/pending`). */
export interface PendingDocument extends UserDocument {
  user: DocumentOwner;
  type: DocumentType;
  /** Prihod sa profila, samo uz vrste koje ga dokazuju. */
  declared_income: number | null;
}

export type VerifyDocumentStatus = "verified" | "rejected";

/** Mora da odgovara backend validaciji (`document-file.ts`). */
export const DOCUMENT_UPLOAD_RULES = {
  maxSizeBytes: 5 * 1024 * 1024,
  maxSizeLabel: "5 MB",
  accept: ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg",
  allowedMimeTypes: ["application/pdf", "image/png", "image/jpeg"],
  allowedLabel: "PDF, PNG ili JPG",
} as const;

/** Provera pre slanja (server proverava i sadržaj fajla). */
export function validateDocumentFile(file: File): string | null {
  if (file.size === 0) return "Izabrani fajl je prazan.";
  if (file.size > DOCUMENT_UPLOAD_RULES.maxSizeBytes) {
    return `Fajl je prevelik (maksimalno ${DOCUMENT_UPLOAD_RULES.maxSizeLabel}).`;
  }
  const allowed: readonly string[] = DOCUMENT_UPLOAD_RULES.allowedMimeTypes;
  if (file.type && !allowed.includes(file.type)) {
    return `Nedozvoljen tip fajla. Dozvoljeni su ${DOCUMENT_UPLOAD_RULES.allowedLabel}.`;
  }
  return null;
}

export function formatFileSize(
  bytes: number | null | undefined,
): string | null {
  if (!bytes) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
