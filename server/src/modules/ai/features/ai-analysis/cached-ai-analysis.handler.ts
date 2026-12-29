import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from 'src/common/entities/simulation.entity';
import { SimulationResult } from 'src/common/entities/simulation-results.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { AiAnalysisHandler } from './ai-analysis.service';
import { stripReasoning } from './strip-reasoning';

export interface CachedAiAnalysis {
  analysis: string;
  fromCache: boolean;
  generatedAt: Date;
  model: string | null;
}

/**
 * AI analiza keširana po simulaciji (kolone `aiAnalysis*` u simulation_results).
 * Rezultati simulacije se ne menjaju posle čuvanja, pa je keš validan dok se
 * eksplicitno ne zatraži osvežavanje (`refresh = true`).
 * Istovremeni zahtevi za istu simulaciju dele jedan poziv LLM-a.
 */
@Injectable()
export class CachedAiAnalysisHandler {
  private readonly inFlight = new Map<string, Promise<CachedAiAnalysis>>();

  constructor(
    @InjectRepository(SimulationResult)
    private readonly resultRepo: Repository<SimulationResult>,
    private readonly aiAnalysisHandler: AiAnalysisHandler,
  ) {}

  /** `simulation` mora biti već učitana i proverena (vlasništvo) u pozivaocu. */
  async execute(
    simulation: Simulation,
    options: { refresh?: boolean } = {},
  ): Promise<CachedAiAnalysis> {
    if (!simulation.result) {
      throw new BusinessValidationException(
        'Izabrana simulacija nema validne podatke ili rezultate proračuna.',
      );
    }
    const resultId = simulation.result.id;

    if (!options.refresh) {
      const cached = await this.resultRepo.findOne({
        where: { id: resultId },
        select: {
          id: true,
          aiAnalysis: true,
          aiAnalysisGeneratedAt: true,
          aiAnalysisModel: true,
        },
      });
      // Analize keširane pre Faze 4 mogu sadržati `<think>` blok: čiste se pri
      // čitanju, a ako posle čišćenja ništa ne ostane, generišu se ponovo.
      const cachedAnalysis = cached?.aiAnalysis
        ? stripReasoning(cached.aiAnalysis)
        : '';
      if (cached && cachedAnalysis) {
        return {
          analysis: cachedAnalysis,
          fromCache: true,
          generatedAt: cached.aiAnalysisGeneratedAt ?? new Date(0),
          model: cached.aiAnalysisModel,
        };
      }
    }

    const pending = this.inFlight.get(resultId);
    if (pending) return pending;

    const job = this.generateAndStore(simulation, resultId).finally(() =>
      this.inFlight.delete(resultId),
    );
    this.inFlight.set(resultId, job);
    return job;
  }

  private async generateAndStore(
    simulation: Simulation,
    resultId: string,
  ): Promise<CachedAiAnalysis> {
    // `aiAnalysis*` kolone su `select: false`, pa stari tekst ne ulazi u prompt.
    const analysis = await this.aiAnalysisHandler.execute(simulation);
    const generatedAt = new Date();
    const model = this.aiAnalysisHandler.model;

    await this.resultRepo.update(
      { id: resultId },
      {
        aiAnalysis: analysis,
        aiAnalysisGeneratedAt: generatedAt,
        aiAnalysisModel: model,
      },
    );

    return { analysis, fromCache: false, generatedAt, model };
  }
}
