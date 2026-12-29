import type { Repository } from 'typeorm';
import type { Simulation } from 'src/common/entities/simulation.entity';
import type { SimulationResult } from 'src/common/entities/simulation-results.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import type { AiAnalysisHandler } from './ai-analysis.service';
import { CachedAiAnalysisHandler } from './cached-ai-analysis.handler';

const simulation = {
  id: 'sim-1',
  loanTermMonths: 36,
  result: { id: 'res-1', monthlyPayment: 450 },
} as unknown as Simulation;

function setup(cached: Partial<SimulationResult> | null) {
  const findOne = jest.fn().mockResolvedValue(cached);
  const update = jest.fn().mockResolvedValue({ affected: 1 });
  const llm = jest.fn().mockResolvedValue('# Nova analiza\nUčešće je u redu.');
  const resultRepo = {
    findOne,
    update,
  } as unknown as Repository<SimulationResult>;
  const ai = {
    execute: llm,
    model: 'test-model',
  } as unknown as AiAnalysisHandler;
  return {
    handler: new CachedAiAnalysisHandler(resultRepo, ai),
    findOne,
    update,
    llm,
  };
}

describe('CachedAiAnalysisHandler', () => {
  it('cache miss: zove LLM jednom i čuva analizu uz model i vreme', async () => {
    const { handler, llm, update } = setup({ id: 'res-1', aiAnalysis: null });

    const out = await handler.execute(simulation);

    expect(llm).toHaveBeenCalledTimes(1);
    expect(llm).toHaveBeenCalledWith(simulation);
    expect(out.fromCache).toBe(false);
    expect(out.analysis).toContain('Učešće');
    expect(update).toHaveBeenCalledWith(
      { id: 'res-1' },
      expect.objectContaining({
        aiAnalysis: out.analysis,
        aiAnalysisModel: 'test-model',
        aiAnalysisGeneratedAt: expect.any(Date) as Date,
      }),
    );
  });

  it('stari keš sa <think> blokom se čisti pri čitanju', async () => {
    const { handler, llm } = setup({
      id: 'res-1',
      aiAnalysis: '<think>interno</think>\n# Keširana analiza',
      aiAnalysisModel: 'stari-model',
    });

    const out = await handler.execute(simulation);

    expect(llm).not.toHaveBeenCalled();
    expect(out.analysis).toBe('# Keširana analiza');
  });

  it('keš koji je bio samo reasoning se generiše ponovo', async () => {
    const { handler, llm } = setup({
      id: 'res-1',
      aiAnalysis: '<think>presečeno',
    });

    const out = await handler.execute(simulation);

    expect(llm).toHaveBeenCalledTimes(1);
    expect(out.fromCache).toBe(false);
  });

  it('cache hit: vraća sačuvanu analizu bez poziva LLM-a', async () => {
    const generatedAt = new Date('2026-12-01T10:00:00Z');
    const { handler, llm, update, findOne } = setup({
      id: 'res-1',
      aiAnalysis: 'Keširana analiza',
      aiAnalysisGeneratedAt: generatedAt,
      aiAnalysisModel: 'stari-model',
    });

    const out = await handler.execute(simulation);

    expect(llm).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(out).toEqual({
      analysis: 'Keširana analiza',
      fromCache: true,
      generatedAt,
      model: 'stari-model',
    });
    // `aiAnalysis` je select:false, pa mora biti eksplicitno tražen
    expect(findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'res-1' },
        select: expect.objectContaining({ aiAnalysis: true }) as object,
      }),
    );
  });

  it('force refresh: ignoriše keš, zove LLM i prepisuje analizu', async () => {
    const { handler, llm, update, findOne } = setup({
      id: 'res-1',
      aiAnalysis: 'Keširana analiza',
    });

    const out = await handler.execute(simulation, { refresh: true });

    expect(findOne).not.toHaveBeenCalled();
    expect(llm).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(out.fromCache).toBe(false);
    expect(out.analysis).toContain('Nova analiza');
  });

  it('istovremeni zahtevi za istu simulaciju dele jedan poziv LLM-a', async () => {
    const { handler, llm } = setup(null);

    const [a, b] = await Promise.all([
      handler.execute(simulation),
      handler.execute(simulation),
    ]);

    expect(llm).toHaveBeenCalledTimes(1);
    expect(a.analysis).toBe(b.analysis);
  });

  it('greška LLM-a se ne kešira i sledeći pokušaj ponovo zove LLM', async () => {
    const { handler, llm, update } = setup(null);
    llm.mockRejectedValueOnce(new Error('timeout'));

    await expect(handler.execute(simulation)).rejects.toThrow('timeout');
    expect(update).not.toHaveBeenCalled();

    await expect(handler.execute(simulation)).resolves.toMatchObject({
      fromCache: false,
    });
    expect(llm).toHaveBeenCalledTimes(2);
  });

  it('simulacija bez rezultata: validaciona greška bez poziva LLM-a', async () => {
    const { handler, llm } = setup(null);
    await expect(
      handler.execute({ id: 'sim-2' } as unknown as Simulation),
    ).rejects.toThrow(BusinessValidationException);
    expect(llm).not.toHaveBeenCalled();
  });
});
