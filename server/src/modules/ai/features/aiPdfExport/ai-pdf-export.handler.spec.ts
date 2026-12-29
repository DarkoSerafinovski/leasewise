import type { Repository } from 'typeorm';
import type { Simulation } from 'src/common/entities/simulation.entity';
import { PdfLayoutService } from 'src/common/pdf/pdf-layout.service';
import type { GetSimulationDetailsHandler } from 'src/modules/simulations/features/getSimulationDetails/get-simulation-details.handler';
import { ExportSimulationPdfHandler } from 'src/modules/simulations/features/exportSimulationPdf/export-simulation-pdf.handler';
import type { SimulationExplanationHandler } from '../explanation/simulation-explanation.handler';
import { AiPdfExportHandler } from './ai-pdf-export.handler';

const simulation = {
  id: 'sim-12345678',
  user_id: 'user-1',
  loanTermMonths: 48,
  down_payment_pct: 20,
  simulationType: 'self_funding',
  createdAt: new Date('2026-12-01T10:00:00Z'),
  asset: {
    name: 'Škoda Octavia',
    asset_type: 'vehicle',
    base_price: '25000',
    currency: 'EUR',
  },
  product: { product_type: 'CASH_LOAN' },
  portfolio: { name: 'Konzervativni' },
  result: {
    id: 'res-1',
    assetPrice: 25000,
    totalDownPayment: 5000,
    monthlyPayment: 460,
    message: 'Kupovina za keš je povoljnija.',
  },
  selfFundingProgram: {
    bufferMonths: 3,
    bufferValue: 1380,
    isFullySelfSustained: false,
    depletedMonth: 30,
  },
} as unknown as Simulation;

const isPdf = (b: Buffer) => b.subarray(0, 4).toString('latin1') === '%PDF';

describe('AiPdfExportHandler (zajednički PDF layout + objašnjenje)', () => {
  it.each(['ai', 'template'] as const)(
    'pravi PDF i kada je tekst: %s',
    async (source) => {
      const details = {
        executeWithTimeline: jest.fn().mockResolvedValue(simulation),
      } as unknown as GetSimulationDetailsHandler;
      const findOrWrite = jest.fn().mockResolvedValue({
        summary: 'Uz kredit na kraju imate 500 € manje.',
        sections: [{ title: 'Naslov', paragraphs: ['Štednja i učešće.'] }],
        source,
      });
      const pdf = new PdfLayoutService();
      const createDocument = jest.spyOn(pdf, 'createDocument');
      const renderMarkdown = jest.spyOn(pdf, 'renderMarkdown');
      const handler = new AiPdfExportHandler(
        details,
        { findOrWrite } as unknown as SimulationExplanationHandler,
        pdf,
      );

      const buffer = await handler.execute('sim-12345678', 'user-1');

      expect(isPdf(buffer)).toBe(true);
      expect(findOrWrite).toHaveBeenCalledWith(simulation);
      expect(createDocument).toHaveBeenCalledTimes(1);
      expect(renderMarkdown.mock.calls[0][1]).toContain('500 € manje');
    },
  );
});

describe('ExportSimulationPdfHandler (zajednički PDF layout)', () => {
  const point = (month: number) => ({
    month,
    vehicleValue: 20_000 - month * 1_000,
    cashBuyerMoney: 200,
    financedMoney: 9_000 - month * 500,
    remainingDebt: 8_000 - month * 4_000,
  });

  it.each([
    { name: 'bez stanja po mesecima', timeline: null, charts: 0 },
    {
      name: 'sa stanjem po mesecima',
      timeline: [0, 1, 2].map(point),
      charts: 2,
    },
  ])('koristi isti layout servis, $name', async ({ timeline, charts }) => {
    const repo = {
      findOne: jest.fn().mockResolvedValue(simulation),
      manager: {
        findOne: jest.fn().mockResolvedValue({ investmentTimeline: timeline }),
      },
    } as unknown as Repository<Simulation>;
    const pdf = new PdfLayoutService();
    const createDocument = jest.spyOn(pdf, 'createDocument');
    const drawLineChart = jest.spyOn(pdf, 'drawLineChart');
    const handler = new ExportSimulationPdfHandler(repo, pdf);

    const { doc, filename } = await handler.execute('sim-12345678', 'user-1');
    expect(filename).toBe('Simulacija_Škoda Octavia_sim-1234.pdf');
    expect(createDocument).toHaveBeenCalledTimes(1);
    expect(drawLineChart).toHaveBeenCalledTimes(charts);

    const buffer = await pdf.toBuffer(doc);
    expect(isPdf(buffer)).toBe(true);
  });

  it('tuđa simulacija → 403 (provera vlasništva ostaje)', async () => {
    const repo = {
      findOne: jest.fn().mockResolvedValue(simulation),
    } as unknown as Repository<Simulation>;
    const handler = new ExportSimulationPdfHandler(
      repo,
      new PdfLayoutService(),
    );
    await expect(handler.execute('sim-12345678', 'drugi')).rejects.toThrow(
      'Nemate pristup ovoj simulaciji.',
    );
  });
});
