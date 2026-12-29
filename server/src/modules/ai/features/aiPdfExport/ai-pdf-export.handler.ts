import { formatMonths } from 'src/common/text/months';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { GetSimulationDetailsHandler } from 'src/modules/simulations/features/getSimulationDetails/get-simulation-details.handler';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { PdfLayoutService } from 'src/common/pdf/pdf-layout.service';
import type { Simulation } from 'src/common/entities/simulation.entity';
import { CachedAiAnalysisHandler } from '../ai-analysis/cached-ai-analysis.handler';

@Injectable()
export class AiPdfExportHandler {
  private readonly logger = new Logger(AiPdfExportHandler.name);

  constructor(
    private readonly getSimulationDetailsHandler: GetSimulationDetailsHandler,
    private readonly cachedAiAnalysis: CachedAiAnalysisHandler,
    private readonly pdf: PdfLayoutService,
  ) {}

  /**
   * @param refresh true = ignoriši keširanu analizu i ponovo pozovi LLM.
   */
  async execute(
    simulationId: string,
    userId: string,
    refresh = false,
  ): Promise<Buffer> {
    // 1. Detalji simulacije (uključuje proveru vlasništva)
    const simulation = await this.getSimulationDetailsHandler.execute(
      simulationId,
      userId,
    );

    if (!simulation.result) {
      throw new BusinessValidationException(
        'Izabrana simulacija nema validne podatke ili rezultate proračuna.',
      );
    }

    // 2. AI analiza iz keša ili novi poziv LLM-a (Markdown)
    const { analysis } = await this.cachedAiAnalysis.execute(simulation, {
      refresh,
    });

    // 3. PDF
    try {
      return await this.createPdfBuffer(simulation, analysis);
    } catch (error) {
      this.logger.error('Greška pri kreiranju AI PDF-a', error);
      throw new InternalServerErrorException(
        'Došlo je do greške prilikom generisanja PDF dokumenta.',
      );
    }
  }

  private createPdfBuffer(
    simulation: Simulation,
    markdown: string,
  ): Promise<Buffer> {
    const res = simulation.result;
    const doc = this.pdf.createDocument();

    this.pdf.drawHeader(doc, 'Izveštaj o finansijskoj simulaciji i AI analiza');
    this.pdf.drawMeta(doc, `Datum: ${new Date().toLocaleDateString('sr-RS')}`);

    this.pdf.drawSectionTitle(doc, 'Osnovni parametri simulacije');
    this.pdf.drawRows(doc, [
      ['Vrednost imovine', `${res.assetPrice || 0} EUR`],
      ['Učešće', `${res.totalDownPayment || 0} EUR`],
      ['Mesečna rata', `${res.monthlyPayment || 0} EUR`],
      ['Period otplate', formatMonths(simulation.loanTermMonths || 0)],
    ]);

    this.pdf.drawSectionTitle(doc, 'AI finansijski izveštaj');
    this.pdf.renderMarkdown(doc, markdown);

    this.pdf.drawFooters(
      doc,
      'LeaseWise Platforma - AI analiza je informativna i nije finansijski savet',
    );
    return this.pdf.toBuffer(doc);
  }
}
