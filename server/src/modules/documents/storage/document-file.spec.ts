import {
  assertValidDocumentFile,
  MAX_DOCUMENT_SIZE_BYTES,
  sanitizeOriginalName,
} from './document-file';

const PDF = Buffer.from('%PDF-1.7\n%âãÏÓ\n1 0 obj\n');
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

const file = (buffer: Buffer, mimetype?: string, size = buffer.length) => ({
  buffer,
  size,
  mimetype,
});

describe('assertValidDocumentFile', () => {
  it('prepoznaje PDF, PNG i JPG po sadržaju', () => {
    expect(assertValidDocumentFile(file(PDF, 'application/pdf'))).toEqual({
      mime: 'application/pdf',
      ext: 'pdf',
    });
    expect(assertValidDocumentFile(file(PNG, 'image/png')).ext).toBe('png');
    expect(assertValidDocumentFile(file(JPG, 'image/jpg')).ext).toBe('jpg');
    expect(
      assertValidDocumentFile(file(JPG, 'application/octet-stream')).mime,
    ).toBe('image/jpeg');
  });

  it('odbija nedostajući ili prazan fajl', () => {
    expect(() => assertValidDocumentFile(undefined)).toThrow(/obavezan/);
    expect(() => assertValidDocumentFile(file(Buffer.alloc(0)))).toThrow(
      /obavezan/,
    );
  });

  it('odbija fajl veći od 5 MB', () => {
    expect(() =>
      assertValidDocumentFile(
        file(PDF, 'application/pdf', MAX_DOCUMENT_SIZE_BYTES + 1),
      ),
    ).toThrow(/prevelik/);
  });

  it('odbija nedozvoljen sadržaj i lažno deklarisan tip', () => {
    const html = Buffer.from('<html><script>alert(1)</script>');
    expect(() =>
      assertValidDocumentFile(file(html, 'application/pdf')),
    ).toThrow(/Nedozvoljen tip/);
    // PNG sadržaj poslat kao PDF.
    expect(() => assertValidDocumentFile(file(PNG, 'application/pdf'))).toThrow(
      /ne odgovara/,
    );
  });
});

describe('sanitizeOriginalName', () => {
  it('uklanja putanju i kontrolne znakove', () => {
    expect(sanitizeOriginalName('../../etc/passwd')).toBe('passwd');
    expect(sanitizeOriginalName('C:\\temp\\"lk"\u0000.pdf')).toBe('lk.pdf');
    expect(sanitizeOriginalName(undefined)).toBe('dokument');
    expect(sanitizeOriginalName('   ')).toBe('dokument');
  });

  it('vraća UTF-8 ime koje multer dekodira kao latin1', () => {
    const latin1 = Buffer.from('Lična karta – Đorđe.pdf', 'utf8').toString(
      'latin1',
    );
    expect(sanitizeOriginalName(latin1)).toBe('Lična karta – Đorđe.pdf');
    expect(sanitizeOriginalName('izvod.pdf')).toBe('izvod.pdf');
  });
});
