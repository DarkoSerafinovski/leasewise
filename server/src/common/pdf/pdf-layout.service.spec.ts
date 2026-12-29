import { tmpdir } from 'os';
import {
  PdfLayoutService,
  PDF_FONTS,
  assertPdfFontsAvailable,
} from './pdf-layout.service';

/** Unicode kodne tačke iz ToUnicode CMap-e (mapiranje glif → znak u PDF-u). */
function unicodeInPdf(pdf: Buffer): Set<number> {
  const text = pdf.toString('latin1');
  const codes = new Set<number>();
  for (const cmap of text.split('begincmap').slice(1)) {
    const body = cmap.slice(0, cmap.indexOf('endcmap'));
    for (const m of body.matchAll(/<([0-9a-fA-F]{4})>/g)) {
      codes.add(parseInt(m[1], 16));
    }
  }
  return codes;
}

const SERBIAN = 'čćšžđČĆŠŽĐ';

describe('PdfLayoutService', () => {
  const pdf = new PdfLayoutService();

  it('fontovi postoje u repou (fail-fast provera prolazi)', () => {
    expect(() => pdf.onModuleInit()).not.toThrow();
  });

  it('jasno prijavljuje kada fontovi fale', () => {
    expect(() => assertPdfFontsAvailable(tmpdir())).toThrow(
      /PDF fontovi nisu pronađeni/,
    );
  });

  it('ispisuje srpske dijakritike ugrađenim DejaVu fontom (bez Helvetice)', async () => {
    const doc = pdf.createDocument({ compress: false });
    pdf.drawHeader(doc, 'Izveštaj o simulaciji');
    pdf.drawSectionTitle(doc, 'Osnovni parametri');
    pdf.drawRows(doc, [
      ['Učešće', '2.000 EUR'],
      ['Mesečna rata', '350 EUR'],
    ]);
    pdf.renderMarkdown(
      doc,
      `# Naslov ${SERBIAN}\n- **Đak** plaća ćevape\nObična rečenica: šećer, žuto.`,
    );
    pdf.drawNote(doc, 'Napomena: kupovina za keš je povoljnija.');
    pdf.drawFooters(doc, 'Poverljivi finansijski izveštaj');
    const buffer = await pdf.toBuffer(doc);
    const raw = buffer.toString('latin1');

    expect(raw.startsWith('%PDF')).toBe(true);
    expect(raw).toMatch(/\/BaseFont \/[A-Z]{6}\+DejaVuSans\b/);
    expect(raw).toMatch(/\/BaseFont \/[A-Z]{6}\+DejaVuSans-Bold\b/);
    expect(raw).toMatch(/\/BaseFont \/[A-Z]{6}\+DejaVuSans-Oblique\b/);
    expect(raw).toContain('/FontFile2');
    expect(raw).not.toContain('Helvetica');

    const codes = unicodeInPdf(buffer);
    for (const ch of SERBIAN) {
      expect(codes).toContain(ch.codePointAt(0));
    }
  });

  it('podnožje numeriše sve strane i ne otvara praznu stranu', async () => {
    const doc = pdf.createDocument({ compress: false });
    pdf.renderMarkdown(doc, Array(150).fill('Red teksta').join('\n'));
    const pagesBefore = doc.bufferedPageRange().count;
    expect(pagesBefore).toBeGreaterThan(1);
    pdf.drawFooters(doc, 'Footer');
    expect(doc.bufferedPageRange().count).toBe(pagesBefore);

    const raw = (await pdf.toBuffer(doc)).toString('latin1');
    expect((raw.match(/\/Type \/Page\b/g) ?? []).length).toBe(pagesBefore);
  });

  it('red tabele se nikad ne prelama preko dve strane', () => {
    const doc = pdf.createDocument({ compress: false });
    const rowTops: number[] = [];
    jest.spyOn(doc, 'rect').mockImplementation((_x, y) => {
      rowTops.push(y + 1);
      return doc;
    });
    for (let i = 0; i < 200; i++) {
      pdf.drawRow(doc, `Naziv ${i}`, `Vrednost ${i}`, true);
      // Prelomljen red bi kursor ostavio na vrhu nove strane, iznad svog početka.
      expect(doc.y).toBeGreaterThan(rowTops[i]);
    }
    expect(doc.bufferedPageRange().count).toBeGreaterThan(1);
  });

  it('grafikon ostaje ceo na jednoj strani i kada je kursor na dnu', () => {
    const doc = pdf.createDocument({ compress: false });
    doc.y = doc.page.height - 100;
    pdf.drawLineChart(doc, {
      caption: 'Kroz vreme',
      series: [
        { label: 'Keš', color: '#767B8A', values: [100, 80, 60] },
        { label: 'Self-funding', color: '#1D3FBF', values: [100, -20, 70] },
      ],
      startLabel: 'Početak',
      endLabel: '2 meseca',
    });
    expect(doc.bufferedPageRange().count).toBe(2);
    expect(doc.y).toBeLessThan(doc.page.height / 2);
  });

  it('registruje sva tri reza fonta pod internim imenima', () => {
    expect(Object.values(PDF_FONTS).map((f) => f.name)).toEqual([
      'LW-Regular',
      'LW-Bold',
      'LW-Oblique',
    ]);
  });
});
