export interface DocumentUser {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface DocumentType {
  id: number;
  name: string;
  code: string;
  is_mandatory: boolean;
}

export interface PendingDocument {
  id: string;
  user_id: string;
  doc_type_id: number;
  file_url: string;
  status: "pending" | "verified" | "rejected";
  rejection_reason: string | null;
  uploaded_at: string;
  user: DocumentUser;
  type: DocumentType;
}
