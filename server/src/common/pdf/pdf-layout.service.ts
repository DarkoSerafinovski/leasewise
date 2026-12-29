import { existsSync } from 'fs';
import { resolve } from 'path';
import { Injectable, OnModuleInit } from '@nestjs/common';
import PDFDocument from 'pdfkit';

/**
 * Lokalni Unicode TTF font (DejaVu Sans, licenca u assets/fonts/dejavu/LICENSE).
 * Standardni PDF fontovi (Helvetica) nemaju č, ć, š, ž, đ, pa se svi izveštaji
 * pišu ovim fontom. Putanja je ista iz `src/` (ts-jest) i iz `dist/` (build),
 * jer obe strukture imaju istu dubinu: <root>/{src|dist}/common/pdf.
 */
export const PDF_FONT_DIR = resolve(__dirname, '../../../assets/fonts/dejavu');

export const PDF_FONTS = {
  regular: { name: 'LW-Regular', file: 'DejaVuSans.ttf' },
  bold: { name: 'LW-Bold', file: 'DejaVuSans-Bold.ttf' },
  oblique: { name: 'LW-Oblique', file: 'DejaVuSans-Oblique.ttf' },
} as const;

export type PdfFontKey = keyof typeof PDF_FONTS;

const COLORS = {
  brand: '#0F172A',
  heading: '#1E293B',
  text: '#334155',
  label: '#475569',
  muted: '#64748B',
  faint: '#94A3B8',
  rowAlt: '#F8FAFC',
  note: '#0369A1',
} as const;

/** Boje linija na grafikonu: glavna i ona sa kojom se poredi. */
export const PDF_CHART_COLORS = {
  main: '#1D3FBF',
  second: '#C2410C',
  reference: '#767B8A',
} as const;

const CHART_HEIGHT = 110;

const MARGIN = 30;
const TITLE_WITH_ROW_HEIGHT = 28;

export type PdfRow = readonly [label: string, value: string];

export interface PdfLineChart {
  caption: string;
  /** Sve linije imaju isti broj tačaka. */
  series: Array<{ label: string; color: string; values: number[] }>;
  startLabel: string;
  endLabel: string;
}

export interface PdfStep {
  when: string;
  title: string;
  text: string;
}

export interface CreatePdfOptions {
  /** Samo za testove: nekompresovani stream da bi se sadržaj mogao pregledati. */
  compress?: boolean;
}

/** Okrugao korak ose: 1, 2, 2,5 ili 5 puta stepen broja 10. */
function axisStep(range: number): number {
  const rough = range / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 2.5, 5, 10].find((f) => f * power >= rough) ?? 10;
  return factor * power;
}

/** Proverava da li fontovi postoje; baca jasnu grešku ako neki fali. */
export function assertPdfFontsAvailable(dir: string = PDF_FONT_DIR): void {
  const missing = Object.values(PDF_FONTS)
    .map((f) => resolve(dir, f.file))
    .filter((p) => !existsSync(p));
  if (missing.length > 0) {
    throw new Error(
      `PDF fontovi nisu pronađeni: ${missing.join(', ')}. Očekuju se u server/assets/fonts/dejavu.`,
    );
  }
}

/**
 * Zajednički PDF layout za sve izveštaje (izvoz simulacije i AI analiza):
 * font, zaglavlje, sekcije, redovi ključ/vrednost, Markdown i podnožje.
 */
@Injectable()
export class PdfLayoutService implements OnModuleInit {
  /** Fail-fast pri startu aplikacije ako fontovi nisu deo deploy-a. */
  onModuleInit(): void {
    assertPdfFontsAvailable();
  }

  createDocument(options: CreatePdfOptions = {}): PDFKit.PDFDocument {
    const doc = new PDFDocument({
      margin: MARGIN,
      size: 'A4',
      bufferPages: true,
      compress: options.compress ?? true,
    });
    for (const font of Object.values(PDF_FONTS)) {
      doc.registerFont(font.name, resolve(PDF_FONT_DIR, font.file));
    }
    doc.font(PDF_FONTS.regular.name);
    return doc;
  }

  contentWidth(doc: PDFKit.PDFDocument): number {
    return doc.page.width - MARGIN * 2;
  }

  font(doc: PDFKit.PDFDocument, key: PdfFontKey): PDFKit.PDFDocument {
    return doc.font(PDF_FONTS[key].name);
  }

  drawHeader(doc: PDFKit.PDFDocument, subtitle: string): void {
    const width = this.contentWidth(doc);
    doc.rect(MARGIN, MARGIN, width, 35).fill(COLORS.brand);
    this.font(doc, 'bold')
      .fillColor('#FFFFFF')
      .fontSize(13)
      .text('LEASEWISE', MARGIN + 15, MARGIN + 11);
    this.font(doc, 'regular')
      .fontSize(8)
      .text(subtitle.toUpperCase(), MARGIN + 15, MARGIN + 23, {
        align: 'right',
        width: width - 30,
      });
    doc.moveDown(1.5);
  }

  drawMeta(doc: PDFKit.PDFDocument, text: string): void {
    this.font(doc, 'regular')
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(text, MARGIN, doc.y, { align: 'right' });
    doc.moveDown(0.6);
  }

  /** Nova strana ako sadržaj date visine ne staje iznad donje margine. */
  private ensureSpace(doc: PDFKit.PDFDocument, height: number): void {
    if (doc.y + height > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
    }
  }

  /** `contentHeight` drži naslov na istoj strani sa sadržajem ispod njega. */
  drawSectionTitle(
    doc: PDFKit.PDFDocument,
    title: string,
    contentHeight = 0,
  ): void {
    // Naslov ne sme da ostane na dnu strane bez prvog reda.
    this.ensureSpace(doc, TITLE_WITH_ROW_HEIGHT + contentHeight);
    this.font(doc, 'bold')
      .fontSize(9.5)
      .fillColor(COLORS.heading)
      .text(title, MARGIN, doc.y);
    doc.moveDown(0.3);
  }

  private rowHeight(
    doc: PDFKit.PDFDocument,
    label: string,
    value: string,
  ): number {
    const labelHeight = this.font(doc, 'regular')
      .fontSize(8)
      .heightOfString(label, { width: 260 });
    const valueHeight = this.font(doc, 'bold')
      .fontSize(8)
      .heightOfString(value, { width: this.contentWidth(doc) - 270 });
    return Math.max(labelHeight, valueHeight);
  }

  drawRow(
    doc: PDFKit.PDFDocument,
    label: string,
    value: string,
    isAlternate = false,
  ): void {
    const width = this.contentWidth(doc);
    // Naziv i vrednost se crtaju odvojeno, pa bi se bez provere red prelomio
    // tako da naziv ostane na jednoj, a vrednost na sledećoj strani.
    this.ensureSpace(doc, this.rowHeight(doc, label, value));
    const y = doc.y;
    if (isAlternate) {
      doc.rect(MARGIN, y - 1, width, 13).fill(COLORS.rowAlt);
    }
    this.font(doc, 'regular')
      .fontSize(8)
      .fillColor(COLORS.label)
      .text(label, MARGIN + 5, y, { width: 260 });
    this.font(doc, 'bold')
      .fontSize(8)
      .fillColor(COLORS.brand)
      .text(value, 300, y, { width: width - 270, align: 'right' });
    this.font(doc, 'regular');
    doc.moveDown(0.55);
  }

  /** Redovi sa naizmeničnom pozadinom (prvi red bez pozadine). */
  drawRows(doc: PDFKit.PDFDocument, rows: readonly PdfRow[]): void {
    rows.forEach(([label, value], i) =>
      this.drawRow(doc, label, value, i % 2 === 1),
    );
    doc.moveDown(0.5);
  }

  /** Koraci po redu: vreme levo, a naslov i objašnjenje desno od linije. */
  drawSteps(doc: PDFKit.PDFDocument, steps: readonly PdfStep[]): void {
    const left = MARGIN + 105;
    const width = this.contentWidth(doc) - 110;
    for (const { when, title, text } of steps) {
      const height =
        this.font(doc, 'bold').fontSize(10).heightOfString(title, { width }) +
        this.font(doc, 'regular')
          .fontSize(8.5)
          .heightOfString(text, { width }) +
        2;
      this.ensureSpace(doc, height + 12);
      const top = doc.y;
      doc
        .moveTo(left - 12, top)
        .lineTo(left - 12, top + height)
        .lineWidth(2)
        .stroke(PDF_CHART_COLORS.main);
      this.font(doc, 'regular')
        .fontSize(8.5)
        .fillColor(COLORS.muted)
        .text(when, MARGIN + 5, top + 1, { width: 85 });
      this.font(doc, 'bold')
        .fontSize(10)
        .fillColor(COLORS.brand)
        .text(title, left, top, { width });
      this.font(doc, 'regular')
        .fontSize(8.5)
        .fillColor(COLORS.text)
        .text(text, left, doc.y + 2, { width });
      doc.x = MARGIN;
      doc.y = top + height + 12;
    }
  }

  /** Linije na zajedničkoj skali koja kreće od nule, sa legendom iznad. */
  drawLineChart(doc: PDFKit.PDFDocument, chart: PdfLineChart): void {
    this.ensureSpace(doc, CHART_HEIGHT + 45);
    const all = chart.series.flatMap(({ values }) => values);
    const highest = Math.max(...all, 1);
    const lowest = Math.min(...all, 0);
    const step = axisStep(highest - lowest);
    const max = Math.ceil(highest / step) * step;
    const min = Math.floor(lowest / step) * step;
    const left = MARGIN + 50;
    const right = MARGIN + this.contentWidth(doc) - 5;

    this.font(doc, 'regular').fontSize(7.5).fillColor(COLORS.muted);
    doc.text(chart.caption, MARGIN + 5, doc.y);
    const legendY = doc.y + 3;
    let legendX = MARGIN + 5;
    for (const { label, color } of chart.series) {
      doc.rect(legendX, legendY + 3, 12, 3).fill(color);
      doc
        .fillColor(COLORS.label)
        .text(label, legendX + 16, legendY, { lineBreak: false });
      legendX += 16 + doc.widthOfString(label) + 18;
    }

    const top = legendY + 18;
    const bottom = top + CHART_HEIGHT;
    const toY = (value: number) =>
      bottom - ((value - min) / (max - min)) * CHART_HEIGHT;

    for (let tick = min; tick <= max; tick += step) {
      const y = toY(tick);
      doc
        .moveTo(left, y)
        .lineTo(right, y)
        .lineWidth(tick === 0 ? 0.8 : 0.4)
        .stroke(COLORS.faint);
      doc
        .fillColor(COLORS.muted)
        .text(Math.round(tick).toLocaleString('sr-RS'), MARGIN, y - 4, {
          width: 44,
          align: 'right',
        });
    }
    for (const { color, values } of chart.series) {
      values.forEach((value, i) => {
        const x = left + (i / Math.max(values.length - 1, 1)) * (right - left);
        if (i === 0) doc.moveTo(x, toY(value));
        else doc.lineTo(x, toY(value));
      });
      doc.lineWidth(1.6).stroke(color);
    }
    doc.fillColor(COLORS.muted).text(chart.startLabel, left, bottom + 4);
    doc.text(chart.endLabel, left, bottom + 4, {
      width: right - left,
      align: 'right',
    });
    doc.x = MARGIN;
    doc.y = bottom + 22;
  }

  drawNote(doc: PDFKit.PDFDocument, text: string): void {
    this.font(doc, 'oblique')
      .fontSize(8.5)
      .fillColor(COLORS.note)
      .text(text, MARGIN + 5, doc.y, { width: this.contentWidth(doc) - 10 });
    this.font(doc, 'regular');
  }

  /** Jednostavan Markdown (naslovi #/##/###, liste, **bold** uklonjen) u PDF. */
  renderMarkdown(doc: PDFKit.PDFDocument, md: string): void {
    const stripBold = (s: string) => s.replace(/\*\*(.*?)\*\*/g, '$1');
    const width = this.contentWidth(doc);

    for (const line of md.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) {
        doc.moveDown(0.3);
        continue;
      }

      const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
      if (heading) {
        const level = heading[1].length;
        const size = [13, 12, 11, 10.5][level - 1];
        this.font(doc, 'bold')
          .fillColor(level <= 2 ? COLORS.brand : COLORS.text)
          .fontSize(size)
          .text(stripBold(heading[2]), MARGIN, doc.y, { width });
        doc.moveDown(level <= 2 ? 0.3 : 0.2);
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        this.font(doc, 'regular')
          .fillColor(COLORS.text)
          .fontSize(10)
          .text(`•  ${stripBold(trimmed.substring(2))}`, MARGIN, doc.y, {
            indent: 10,
            width,
            align: 'left',
          });
        doc.moveDown(0.2);
      } else {
        this.font(doc, 'regular')
          .fillColor(COLORS.text)
          .fontSize(10)
          .text(stripBold(trimmed), MARGIN, doc.y, {
            width,
            align: 'justify',
          });
        doc.moveDown(0.3);
      }
    }
  }

  /** Podnožje sa brojem strane na svim stranama (zahteva bufferPages). */
  drawFooters(doc: PDFKit.PDFDocument, label: string): void {
    const range = doc.bufferedPageRange();
    const width = this.contentWidth(doc);
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      // Privremeno bez donje margine, da tekst u podnožju ne otvori novu stranu.
      const bottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      const y = doc.page.height - 25;
      this.font(doc, 'regular').fontSize(7.5).fillColor(COLORS.faint);
      doc.text(label, MARGIN, y, { lineBreak: false });
      doc.text(`Strana ${i + 1} od ${range.count}`, MARGIN, y, {
        align: 'right',
        width,
        lineBreak: false,
      });
      doc.page.margins.bottom = bottom;
    }
  }

  /** Završava dokument i vraća ceo PDF kao Buffer. */
  toBuffer(doc: PDFKit.PDFDocument): Promise<Buffer> {
    return new Promise((resolvePdf, reject) => {
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolvePdf(Buffer.concat(chunks)));
      doc.on('error', reject);
      doc.end();
    });
  }
}
