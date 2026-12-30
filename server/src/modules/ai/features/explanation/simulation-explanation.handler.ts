import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Simulation } from 'src/common/entities/simulation.entity';
import { SimulationResult } from 'src/common/entities/simulation-results.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { AiQuotaService, type AiQuota } from './ai-quota.service';
import { parseSections, toMarkdown } from './explanation-text';
import { ExplanationWriter } from './explanation-writer';
import {
  buildSimulationFacts,
  type ExplanationSection,
} from './simulation-facts';

export interface SimulationExplanation {
  /** Zaključak uvek piše server, i kada je ostatak teksta napisao LLM. */
  summary: string;
  sections: ExplanationSection[];
  source: 'ai' | 'template';
  /** Koliko AI objašnjenja korisnik još ima ovog meseca. */
  quota: AiQuota;
}

/**
 * Objašnjenje sačuvane simulacije. Rezultat se posle čuvanja ne menja, pa se
 * tekst LLM-a traži jednom i čuva u `simulation_results.aiAnalysis`. Kada LLM
 * nije dostupan ili je korisnik potrošio mesečni broj, vraća se gotov tekst,
 * koji se ne čuva.
 * `simulation` je već učitana i proverena (vlasništvo) u pozivaocu.
 */
@Injectable()
export class SimulationExplanationHandler {
  private readonly inFlight = new Map<string, Promise<SimulationExplanation>>();

  constructor(
    @InjectRepository(SimulationResult)
    private readonly resultRepo: Repository<SimulationResult>,
    private readonly writer: ExplanationWriter,
    private readonly quota: AiQuotaService,
  ) {}

  /** Ono što već postoji, bez poziva LLM-a. */
  async find(simulation: Simulation): Promise<SimulationExplanation> {
    if (!simulation.result) {
      throw new BusinessValidationException(
        'Izabrana simulacija nema validne podatke ili rezultate proračuna.',
      );
    }
    const { summary, sections } = buildSimulationFacts(simulation);
    const saved = await this.resultRepo.findOne({
      where: { id: simulation.result.id },
      select: { id: true, aiAnalysis: true },
    });
    const written = saved?.aiAnalysis ? parseSections(saved.aiAnalysis) : null;
    const quota = await this.quota.find(simulation.user_id);
    return written
      ? { summary, sections: written, source: 'ai', quota }
      : { summary, sections, source: 'template', quota };
  }

  /** Istovremeni zahtevi za istu simulaciju dele jedan poziv LLM-a. */
  async findOrWrite(simulation: Simulation): Promise<SimulationExplanation> {
    const existing = await this.find(simulation);
    if (existing.source === 'ai') return existing;

    const pending = this.inFlight.get(simulation.id);
    if (pending) return pending;
    const job = this.write(simulation, existing).finally(() =>
      this.inFlight.delete(simulation.id),
    );
    this.inFlight.set(simulation.id, job);
    return job;
  }

  private async write(
    simulation: Simulation,
    template: SimulationExplanation,
  ): Promise<SimulationExplanation> {
    const { user_id: userId } = simulation;
    const month = await this.quota.reserve(userId);
    const sections = month
      ? await this.askAndSave(simulation, () =>
          this.quota.release(userId, month),
        )
      : null;
    const quota = await this.quota.find(userId);
    return sections
      ? { summary: template.summary, sections, source: 'ai', quota }
      : { ...template, quota };
  }

  /** `giveBack` se poziva kada korisnik nije dobio tekst. */
  private async askAndSave(
    simulation: Simulation,
    giveBack: () => Promise<void>,
  ): Promise<ExplanationSection[] | null> {
    let isSaved = false;
    try {
      const written = await this.writer.write(buildSimulationFacts(simulation));
      if (!written) return null;
      await this.resultRepo.update(
        { id: simulation.result.id },
        {
          aiAnalysis: toMarkdown(written.sections),
          aiAnalysisGeneratedAt: new Date(),
          aiAnalysisModel: written.model,
        },
      );
      isSaved = true;
      return written.sections;
    } finally {
      if (!isSaved) await giveBack();
    }
  }
}
