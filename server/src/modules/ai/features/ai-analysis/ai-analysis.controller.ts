import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { AiAnalysisHandler } from './ai-analysis.service';

/** Najviše 5 AI analiza u minutu po korisniku (svaki poziv troši Groq kvotu). */
export const AI_ANALYSIS_RATE_LIMIT = { limit: 5, ttl: 60_000 };
/** Gornja granica za JSON koji ide u prompt (sačuvana simulacija je ~5 KB). */
export const AI_ANALYSIS_MAX_BODY_CHARS = 20_000;

@Controller('simulations')
export class AiAnalysisController {
  constructor(private readonly aiAnalysisHandler: AiAnalysisHandler) {}

  /**
   * Analiza proizvoljnog JSON-a simulacije (Faza 4: samo admin, uz rate limit).
   * Frontend je ne koristi: korisnici dobijaju analizu svoje sačuvane simulacije
   * preko `GET /simulations/:id/export-ai-pdf` (provera vlasništva + keš).
   * Ovde telo ide direktno u prompt, bez veze sa simulacijom u bazi i bez keša,
   * pa ostaje kao admin/demo alat (npr. u Swagger-u).
   */
  @Post('ai-analysis')
  @Roles('admin')
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: AI_ANALYSIS_RATE_LIMIT })
  async analyzeSimulation(@Body() simulationData: Record<string, unknown>) {
    if (
      JSON.stringify(simulationData ?? {}).length > AI_ANALYSIS_MAX_BODY_CHARS
    ) {
      throw new BusinessValidationException(
        'Podaci simulacije su preveliki za AI analizu.',
      );
    }

    const analysisMarkdown =
      await this.aiAnalysisHandler.execute(simulationData);

    return {
      success: true,
      analysis: analysisMarkdown,
    };
  }
}
