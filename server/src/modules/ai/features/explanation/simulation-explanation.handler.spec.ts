import type { Repository } from 'typeorm';
import type { SimulationResult } from 'src/common/entities/simulation-results.entity';
import type { Simulation } from 'src/common/entities/simulation.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { toMarkdown } from './explanation-text';
import type { AiQuotaService } from './ai-quota.service';
import type { ExplanationWriter } from './explanation-writer';
import { SimulationExplanationHandler } from './simulation-explanation.handler';
import { SECTION_TITLES } from './simulation-facts';

const simulation = {
  id: 'sim-1',
  user_id: 'user-1',
  asset: { name: 'Fiat Panda' },
  product: { product_type: 'CASH_LOAN' },
  simulationType: 'financed',
  loanTermMonths: 36,
  result: {
    id: 'res-1',
    assetPrice: '15000',
    totalDownPayment: '3000',
    monthlyPayment: '360',
    totalInterest: '960',
    netBenefit: '-400',
  },
} as unknown as Simulation;

const sections = SECTION_TITLES.map((title) => ({
  title,
  paragraphs: ['Tekst modela.'],
}));

function setup(aiAnalysis: string | null) {
  const update = jest.fn().mockResolvedValue({ affected: 1 });
  const write = jest.fn().mockResolvedValue({ sections, model: 'm' });
  const repo = {
    findOne: jest.fn().mockResolvedValue({ id: 'res-1', aiAnalysis }),
    update,
  } as unknown as Repository<SimulationResult>;
  const quota = {
    find: jest.fn().mockResolvedValue({ limit: 5, remaining: 4 }),
    reserve: jest.fn().mockResolvedValue('2026-12-01'),
    release: jest.fn().mockResolvedValue(undefined),
  };
  const handler = new SimulationExplanationHandler(
    repo,
    { write } as unknown as ExplanationWriter,
    quota as unknown as AiQuotaService,
  );
  return { handler, update, write, quota };
}

describe('SimulationExplanationHandler', () => {
  it('čitanje nikad ne zove LLM', async () => {
    const { handler, write } = setup(null);
    const found = await handler.find(simulation);
    expect(found.source).toBe('template');
    expect(found.summary).toContain('400 € manje');
    expect(write).not.toHaveBeenCalled();
  });

  it('nov tekst se čuva uz model, a zaključak piše server', async () => {
    const { handler, update, quota } = setup(null);
    const written = await handler.findOrWrite(simulation);
    expect(written).toMatchObject({ source: 'ai', sections });
    expect(written.summary).toContain('400 € manje');
    expect(update).toHaveBeenCalledWith(
      { id: 'res-1' },
      expect.objectContaining({
        aiAnalysis: toMarkdown(sections),
        aiAnalysisModel: 'm',
      }),
    );
    expect(quota.reserve).toHaveBeenCalledWith('user-1');
    expect(quota.release).not.toHaveBeenCalled();
  });

  it('sačuvan tekst se koristi bez novog poziva', async () => {
    const { handler, write, quota } = setup(toMarkdown(sections));
    await expect(handler.findOrWrite(simulation)).resolves.toMatchObject({
      source: 'ai',
      sections,
    });
    expect(write).not.toHaveBeenCalled();
    expect(quota.reserve).not.toHaveBeenCalled();
  });

  it('potrošen mesečni broj: gotov tekst, bez poziva LLM-a', async () => {
    const { handler, write, quota } = setup(null);
    quota.reserve.mockResolvedValue(null);
    const written = await handler.findOrWrite(simulation);
    expect(written.source).toBe('template');
    expect(write).not.toHaveBeenCalled();
    expect(quota.release).not.toHaveBeenCalled();
  });

  it('greška pri čuvanju vraća zauzeto objašnjenje', async () => {
    const { handler, update, quota } = setup(null);
    update.mockRejectedValue(new Error('baza'));
    await expect(handler.findOrWrite(simulation)).rejects.toThrow('baza');
    expect(quota.release).toHaveBeenCalledWith('user-1', '2026-12-01');
  });

  it('LLM nije dostupan: vraća gotov tekst i ne čuva ga', async () => {
    const { handler, write, update, quota } = setup(null);
    write.mockResolvedValue(null);
    const written = await handler.findOrWrite(simulation);
    expect(written.source).toBe('template');
    expect(update).not.toHaveBeenCalled();
    expect(quota.release).toHaveBeenCalledWith('user-1', '2026-12-01');
  });

  it('istovremeni zahtevi dele jedan poziv i jedno objašnjenje', async () => {
    const { handler, write, quota } = setup(null);
    await Promise.all([
      handler.findOrWrite(simulation),
      handler.findOrWrite(simulation),
    ]);
    expect(write).toHaveBeenCalledTimes(1);
    expect(quota.reserve).toHaveBeenCalledTimes(1);
  });

  it('simulacija bez rezultata je greška', async () => {
    const { handler } = setup(null);
    await expect(
      handler.find({ id: 'sim-2' } as unknown as Simulation),
    ).rejects.toThrow(BusinessValidationException);
  });
});
