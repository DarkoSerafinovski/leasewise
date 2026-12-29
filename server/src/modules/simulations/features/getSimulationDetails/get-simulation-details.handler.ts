import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';
import { loadInvestmentTimeline } from '../investment-summary';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class GetSimulationDetailsHandler {
  constructor(
    @InjectRepository(Simulation)
    private readonly simulationRepo: Repository<Simulation>,
  ) {}

  async execute(simulationId: string, userId: string): Promise<Simulation> {
    const simulation = await this.simulationRepo.findOne({
      where: { id: simulationId },
      relations: [
        'asset',
        'product',
        'portfolio',
        'result',
        'selfFundingProgram',
      ],
    });

    if (!simulation) {
      throw new EntityNotFoundException('Simulation', simulationId);
    }

    if (simulation.user_id !== userId) {
      throw new ForbiddenException('Nemate pristup ovoj simulaciji.');
    }

    return simulation;
  }

  /** Detalji sa stanjem po mesecima, koje se inače ne učitava. */
  async executeWithTimeline(
    simulationId: string,
    userId: string,
  ): Promise<Simulation> {
    const simulation = await this.execute(simulationId, userId);
    if (simulation.result) {
      simulation.result.investmentTimeline = await loadInvestmentTimeline(
        this.simulationRepo.manager,
        simulation.result.id,
      );
    }
    return simulation;
  }
}
