import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { GetSimulationDetailsHandler } from 'src/modules/simulations/features/getSimulationDetails/get-simulation-details.handler';
import { AiAnalysisHandler } from '../ai-analysis/ai-analysis.service';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class AiPdfExportHandler {
  constructor(
    private readonly getSimulationDetailsHandler: GetSimulationDetailsHandler,
    private readonly aiAnalysisHandler: AiAnalysisHandler,
  ) {}

  async execute(simulationId: string, userId: string): Promise<Buffer> {
    // 1. Izvlačenje detalja simulacije (JSON)
    const simulationJson = await this.getSimulationDetailsHandler.execute(
      simulationId,
      userId,
    );

    if (!simulationJson) {
      throw new NotFoundException(
        `Simulacija sa ID-jem ${simulationId} nije pronađena.`,
      );
    }

    if (!simulationJson.result) {
      throw new BusinessValidationException(
        'Izabrana simulacija nema validne podatke ili rezultate proračuna.',
      );
    }

    // 2. Poziv AI analize (vraća Markdown string)
    const markdownAnalysis =
      await this.aiAnalysisHandler.execute(simulationJson);

    if (!markdownAnalysis) {
      throw new InternalServerErrorException(
        'AI analiza nije mogla biti generisana.',
      );
    }

    try {
      // 3. Generisanje PDF-a preko pdfkit-a
      const pdfBuffer = await this.createPdfBuffer(
        simulationJson,
        markdownAnalysis,
      );
      return pdfBuffer;
    } catch (error) {
      console.error('Greška pri kreiranju PDF-a u handleru:', error);
      throw new InternalServerErrorException(
        'Došlo je do greške prilikom generisanja PDF dokumenta.',
      );
    }
  }

  /**
   * Pomoćna metoda za zamenu slova sa kvačicama u celavu latinicu
   */
  private sanitizeToLatin(text: string): string {
    if (!text) return '';
    return text
      .replace(/č/g, 'c')
      .replace(/Č/g, 'C')
      .replace(/ć/g, 'c')
      .replace(/Ć/g, 'C')
      .replace(/š/g, 's')
      .replace(/Š/g, 'S')
      .replace(/ž/g, 'z')
      .replace(/Ž/g, 'Z')
      .replace(/đ/g, 'dj')
      .replace(/Đ/g, 'Dj');
  }

  /**
   * Privatna metoda koja koristi pdfkit za kreiranje PDF Buffer-a
   */
  private createPdfBuffer(
    simulationData: Record<string, any>,
    markdownText: string,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // --- HEADER ---
      doc
        .fillColor('#0f172a')
        .fontSize(22)
        .font('Helvetica-Bold')
        .text('LeaseWise');
      doc
        .fillColor('#475569')
        .fontSize(12)
        .font('Helvetica')
        // Sanitizovan naslov
        .text(
          this.sanitizeToLatin(
            'Izveštaj o finansijskoj simulaciji i AI analiza',
          ),
        );
      doc
        .fillColor('#94a3b8')
        .fontSize(9)
        .text(`Datum: ${new Date().toLocaleDateString('sr-RS')}`);
      doc.moveDown(0.5);

      // Horizontalna linija
      doc
        .strokeColor('#e2e8f0')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke();
      doc.moveDown(1);

      // --- TABELA / SUMAR PARAMETARA ---
      doc
        .fillColor('#1e293b')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(this.sanitizeToLatin('Osnovni parametri simulacije'));
      doc.moveDown(0.5);

      // Labela sa ucescem i mesecom pretvorene u celavu latinicu
      const params = [
        ['Vrednost imovine:', `${simulationData.result.assetPrice || 0} EUR`],
        ['Ucesce:', `${simulationData.result.totalDownPayment || 0} EUR`],
        ['Mesecna rata:', `${simulationData.result.monthlyPayment || 0} EUR`],
        ['Period otplate:', `${simulationData.loanTermMonths || 0} meseci`],
      ];

      params.forEach(([label, value]) => {
        const y = doc.y;
        doc
          .fillColor('#334155')
          .fontSize(10)
          .font('Helvetica-Bold')
          .text(this.sanitizeToLatin(label), 50, y, { width: 150 });
        doc.fillColor('#0f172a').font('Helvetica').text(value, 200, y);
        doc.moveDown(0.3);
      });

      doc.moveDown(1);

      // Horizontalna linija razdvajanja
      doc
        .strokeColor('#f1f5f9')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke();
      doc.moveDown(1);

      // --- AI IZVEŠTAJ (Parsirani Markdown) ---
      doc
        .fillColor('#1e293b')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(this.sanitizeToLatin('AI Finansijski Izvestaj'));
      doc.moveDown(0.5);

      // Prosledjujemo ciscen markdown
      const cleanMarkdown = this.sanitizeToLatin(markdownText);
      this.renderMarkdown(doc, cleanMarkdown);

      // Završavanje dokumenta
      doc.end();
    });
  }

  /**
   * Pomoćna metoda za ispisivanje Markdown linija u PDFKit dokument
   */
  private renderMarkdown(doc: PDFKit.PDFDocument, md: string) {
    const lines = md.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        doc.moveDown(0.3);
        continue;
      }

      if (trimmed.startsWith('# ')) {
        const title = trimmed.replace('# ', '');
        doc
          .fillColor('#0f172a')
          .fontSize(13)
          .font('Helvetica-Bold')
          .text(title);
        doc.moveDown(0.3);
      } else if (trimmed.startsWith('## ')) {
        const title = trimmed.replace('## ', '');
        doc
          .fillColor('#0f172a')
          .fontSize(12)
          .font('Helvetica-Bold')
          .text(title);
        doc.moveDown(0.3);
      } else if (trimmed.startsWith('### ')) {
        const title = trimmed.replace('### ', '');
        doc
          .fillColor('#334155')
          .fontSize(11)
          .font('Helvetica-Bold')
          .text(title);
        doc.moveDown(0.2);
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const cleanText = trimmed.substring(2).replace(/\*\*(.*?)\*\*/g, '$1');
        doc
          .fillColor('#334155')
          .fontSize(10)
          .font('Helvetica')
          .text(`•  ${cleanText}`, {
            indent: 10,
            align: 'left',
          });
        doc.moveDown(0.2);
      } else {
        const cleanText = trimmed.replace(/\*\*(.*?)\*\*/g, '$1');
        doc
          .fillColor('#334155')
          .fontSize(10)
          .font('Helvetica')
          .text(cleanText, {
            align: 'justify',
          });
        doc.moveDown(0.3);
      }
    }
  }
}
