export enum DocumentStatus {
  PENDING = "pending",
  VERIFIED = "verified",
  REJECTED = "rejected",
}

export interface DocumentType {
  id: number;
  name: string;
  code: string;
  is_mandatory: boolean;
}

export interface UserDocument {
  id: string;
  user_id: string;
  doc_type_id: number;
  file_url: string;
  status: DocumentStatus;
  rejection_reason: string | null;
  uploaded_at: string;
}

export const mockDocumentTypes: DocumentType[] = [
  {
    id: 1,
    name: "Očitana lična karta / Pasoš",
    code: "ID_CARD",
    is_mandatory: true,
  },
  {
    id: 2,
    name: "Potvrda o zaposlenju i primanjima",
    code: "EMPLOYMENT_PROOF",
    is_mandatory: true,
  },
  {
    id: 3,
    name: "Izvod iz banke (Prethodna 3 meseca)",
    code: "BANK_STATEMENT",
    is_mandatory: true,
  },
  {
    id: 4,
    name: "Poreska prijava (PPP-PD)",
    code: "TAX_RETURN",
    is_mandatory: false,
  },
];

export const initialUserDocuments: UserDocument[] = [
  {
    id: "uuid-1111-2222",
    user_id: "user-uuid-abc",
    doc_type_id: 1,
    file_url: "#",
    status: DocumentStatus.VERIFIED,
    rejection_reason: null,
    uploaded_at: "2026-05-10T14:32:00.000Z",
  },
  {
    id: "uuid-5555-6666",
    user_id: "user-uuid-abc",
    doc_type_id: 2,
    file_url: "#",
    status: DocumentStatus.REJECTED,
    rejection_reason: "Nedostaje pečat poslodavca na strani 2.",
    uploaded_at: "2026-05-12T11:00:00.000Z",
  },
];
