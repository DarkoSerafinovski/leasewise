export interface DocumentType {
  id: number;
  name: string;
  code: string;
  is_mandatory: boolean;
}

export interface ApiDocument {
  id: string;
  user_id: string;
  doc_type_id: number;
  file_url: string;
  status: DocumentStatus;
  rejection_reason: string | null;
  uploaded_at: string;
  type: DocumentType;
}

export interface FormattedDocument {
  id: string;
  name: string;
  status: string;
  fileUrl: string;
  uploadedAt: string;
}

export enum DocumentStatus {
  PENDING = "pending",
  VERIFIED = "verified",
  REJECTED = "rejected",
}
