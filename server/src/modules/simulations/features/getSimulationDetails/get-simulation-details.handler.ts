import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';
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
}
