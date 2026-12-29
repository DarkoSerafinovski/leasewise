import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';
import { isRental } from 'src/common/finance/product-installment';
import {
  buildVehicleDebt,
  type VehicleDebt,
} from 'src/common/finance/vehicle-debt';
import { loadMonthlyDetails } from '../investment-summary';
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
    const { result } = simulation;
    if (result) {
      const {
        investmentTimeline: timeline,
        earlyRepayment,
        crisisTest,
      } = await loadMonthlyDetails(this.simulationRepo.manager, result.id);
      result.investmentTimeline = timeline;
      result.earlyRepayment = earlyRepayment;
      result.crisisTest = crisisTest;
      // Ne čuva se: računa se iz stanja po mesecima.
      const insight: { vehicleDebt: VehicleDebt | null } = {
        vehicleDebt: buildVehicleDebt(
          timeline,
          isRental(simulation.product.product_type),
        ),
      };
      Object.assign(result, insight);
    }
    return simulation;
  }
}
