import { Controller, Post, Body } from '@nestjs/common';
import { AiAnalysisHandler } from './ai-analysis.service';

@Controller('simulations')
export class AiAnalysisController {
  constructor(private readonly aiAnalysisHandler: AiAnalysisHandler) {}

  @Post('ai-analysis')
  async analyzeSimulation(@Body() simulationData: Record<string, any>) {
    const analysisMarkdown =
      await this.aiAnalysisHandler.execute(simulationData);

    return {
      success: true,
      analysis: analysisMarkdown,
    };
  }
}
