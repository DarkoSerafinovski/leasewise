import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

/** Najveća dozvoljena veličina dokumenta (5 MB). */
export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE_LABEL = '5 MB';

export interface DocumentFileKind {
  mime: 'application/pdf' | 'image/png' | 'image/jpeg';
  ext: 'pdf' | 'png' | 'jpg';
}

/**
 * Dozvoljeni tipovi sa potpisom (magic bytes). MIME tip koji šalje browser se
 * ne smatra pouzdanim: sadržaj mora da odgovara potpisu, a deklarisani tip
 * (ako je poslat) mora da se slaže sa prepoznatim.
 */
const SIGNATURES: Array<DocumentFileKind & { magic: number[] }> = [
  {
    mime: 'application/pdf',
    ext: 'pdf',
    magic: [0x25, 0x50, 0x44, 0x46, 0x2d],
  }, // %PDF-
  {
    mime: 'image/png',
    ext: 'png',
    magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  },
  { mime: 'image/jpeg', ext: 'jpg', magic: [0xff, 0xd8, 0xff] },
];

const MIME_ALIASES: Record<string, DocumentFileKind['mime']> = {
  'application/pdf': 'application/pdf',
  'image/png': 'image/png',
  'image/jpeg': 'image/jpeg',
  'image/jpg': 'image/jpeg',
  'image/pjpeg': 'image/jpeg',
};

export const ALLOWED_DOCUMENT_TYPES_LABEL = 'PDF, PNG ili JPG';

export interface IncomingDocumentFile {
  buffer: Buffer;
  size: number;
  mimetype?: string;
  originalname?: string;
}

/** Proverava prisustvo, veličinu i stvarni tip fajla; vraća prepoznat tip. */
export function assertValidDocumentFile(
  file: IncomingDocumentFile | undefined,
): DocumentFileKind {
  if (!file || !file.buffer || file.size === 0) {
    throw new BusinessValidationException(
      'Fajl je obavezan i ne sme biti prazan.',
    );
  }
  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    throw new BusinessValidationException(
      `Fajl je prevelik (maksimalno ${MAX_DOCUMENT_SIZE_LABEL}).`,
    );
  }

  const detected = SIGNATURES.find(({ magic }) =>
    magic.every((byte, i) => file.buffer[i] === byte),
  );
  if (!detected) {
    throw new BusinessValidationException(
      `Nedozvoljen tip fajla. Dozvoljeni su ${ALLOWED_DOCUMENT_TYPES_LABEL}.`,
    );
  }

  const declared = file.mimetype?.toLowerCase();
  if (
    declared &&
    declared !== 'application/octet-stream' &&
    MIME_ALIASES[declared] !== detected.mime
  ) {
    throw new BusinessValidationException(
      'Sadržaj fajla ne odgovara njegovom tipu.',
    );
  }

  return { mime: detected.mime, ext: detected.ext };
}

/**
 * Originalno ime služi samo za prikaz i `Content-Disposition`; na disku se
 * fajl uvek čuva pod nasumičnim imenom. Multer dekodira ime kao latin1, pa se
 * vraća u UTF-8 (č, ć, š, ž, đ), a putanja i kontrolni znakovi se uklanjaju.
 */
export function sanitizeOriginalName(name: string | undefined): string {
  if (!name) return 'dokument';
  const utf8 = Buffer.from(name, 'latin1').toString('utf8');
  const decoded = utf8.includes('\uFFFD') ? name : utf8;
  const base = decoded.split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const cleaned = base.replace(/[\u0000-\u001f\u007f"]/g, '').trim();
  return (cleaned || 'dokument').slice(0, 255);
}
