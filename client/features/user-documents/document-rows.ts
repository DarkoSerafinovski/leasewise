import type {
  DocumentType,
  UserDocument,
} from "@/features/documents/types/document";

export interface DocumentRowData {
  type: DocumentType;
  /** Poslednji poslat dokument, od koga zavisi stanje reda. */
  latest: UserDocument | null;
  earlier: UserDocument[];
}

/** Jedan red po vrsti dokumenta, najnoviji dokument prvi. */
export function getDocumentRows(
  types: DocumentType[],
  documents: UserDocument[],
): DocumentRowData[] {
  const newestFirst = [...documents].sort(
    (a, b) => Date.parse(b.uploaded_at) - Date.parse(a.uploaded_at),
  );
  return types.map((type) => {
    const [latest = null, ...earlier] = newestFirst.filter(
      (document) => document.doc_type_id === type.id,
    );
    return { type, latest, earlier };
  });
}

/** Vrste koje više ne važe za nalog, a korisnik ih je ranije slao. */
export function getFormerTypes(
  types: DocumentType[],
  documents: UserDocument[],
): DocumentType[] {
  const former = new Map<number, DocumentType>();
  for (const { type } of documents) {
    if (type && !types.some(({ id }) => id === type.id)) {
      former.set(type.id, type);
    }
  }
  return [...former.values()];
}
