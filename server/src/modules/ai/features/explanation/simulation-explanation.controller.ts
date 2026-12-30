import {
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { GetSimulationDetailsHandler } from 'src/modules/simulations/features/getSimulationDetails/get-simulation-details.handler';
import { SimulationExplanationHandler } from './simulation-explanation.handler';

/** Besplatni Groq limit (100 zahteva dnevno) dele svi korisnici. */
export const EXPLANATION_RATE_LIMIT = { limit: 5, ttl: 60_000 };

@Controller('simulations')
export class SimulationExplanationController {
  constructor(
    private readonly detailsHandler: GetSimulationDetailsHandler,
    private readonly explanationHandler: SimulationExplanationHandler,
  ) {}

  /** Sačuvan tekst LLM-a ili gotov tekst; ne troši Groq limit. */
  @Get(':id/explanation')
  async find(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.explanationHandler.find(
      await this.detailsHandler.executeWithTimeline(id, userId),
    );
  }

  /** Traži tekst od LLM-a ako već nije sačuvan. */
  @Post(':id/explanation')
  @HttpCode(200)
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: EXPLANATION_RATE_LIMIT })
  async write(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.explanationHandler.findOrWrite(
      await this.detailsHandler.executeWithTimeline(id, userId),
    );
  }
}
