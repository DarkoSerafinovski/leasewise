import { describeError } from 'src/common/logging/describe-error';
import { formatMonths } from 'src/common/text/months';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { GetSimulationDetailsHandler } from 'src/modules/simulations/features/getSimulationDetails/get-simulation-details.handler';
import { PdfLayoutService } from 'src/common/pdf/pdf-layout.service';
import type { Simulation } from 'src/common/entities/simulation.entity';
import { toMarkdown } from '../explanation/explanation-text';
import {
  SimulationExplanationHandler,
  type SimulationExplanation,
} from '../explanation/simulation-explanation.handler';

/** Iznosi iz baze stižu kao tekst. */
const wholeEuros = (value: number | string) =>
  `${Math.round(Number(value)).toLocaleString('sr-RS')} EUR`;

@Injectable()
export class AiPdfExportHandler {
  private readonly logger = new Logger(AiPdfExportHandler.name);

  constructor(
    private readonly getSimulationDetailsHandler: GetSimulationDetailsHandler,
    private readonly explanationHandler: SimulationExplanationHandler,
    private readonly pdf: PdfLayoutService,
  ) {}

  async execute(simulationId: string, userId: string): Promise<Buffer> {
    // 1. Detalji simulacije (uključuje proveru vlasništva)
    const simulation =
      await this.getSimulationDetailsHandler.executeWithTimeline(
        simulationId,
        userId,
      );

    // 2. Tekst LLM-a, a kada nije dostupan gotov tekst
    const explanation = await this.explanationHandler.findOrWrite(simulation);

    // 3. PDF
    try {
      return await this.createPdfBuffer(simulation, explanation);
    } catch (error) {
      this.logger.error(
        `Greška pri kreiranju PDF-a sa objašnjenjem: ${describeError(error)}`,
      );
      throw new InternalServerErrorException(
        'Došlo je do greške prilikom generisanja PDF dokumenta.',
      );
    }
  }

  private createPdfBuffer(
    simulation: Simulation,
    { summary, sections, source }: SimulationExplanation,
  ): Promise<Buffer> {
    const res = simulation.result;
    const doc = this.pdf.createDocument();

    this.pdf.drawHeader(doc, 'Objašnjenje finansijske simulacije');
    this.pdf.drawMeta(doc, `Datum: ${new Date().toLocaleDateString('sr-RS')}`);

    this.pdf.drawSectionTitle(doc, 'Osnovni parametri simulacije');
    this.pdf.drawRows(doc, [
      ['Vrednost imovine', wholeEuros(res.assetPrice)],
      ['Učešće', wholeEuros(res.totalDownPayment)],
      ['Mesečna rata', wholeEuros(res.monthlyPayment)],
      ['Period otplate', formatMonths(simulation.loanTermMonths || 0)],
    ]);

    this.pdf.drawSectionTitle(doc, 'Objašnjenje');
    this.pdf.renderMarkdown(doc, `### ${summary}\n\n${toMarkdown(sections)}`);

    this.pdf.drawFooters(
      doc,
      source === 'ai'
        ? 'LeaseWise Platforma - tekst je napisao AI, informativan je i nije finansijski savet'
        : 'LeaseWise Platforma - tekst je informativan i nije finansijski savet',
    );
    return this.pdf.toBuffer(doc);
  }
}
