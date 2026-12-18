import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedSimulationsResult {
  data: Simulation[];
  meta: PaginationMeta;
}

@Injectable()
export class GetUserSimulationsHandler {
  constructor(
    @InjectRepository(Simulation)
    private readonly simulationRepo: Repository<Simulation>,
  ) {}

  async execute(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedSimulationsResult> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.simulationRepo.findAndCount({
      where: { user_id: userId },
      relations: [
        'asset',
        'product',
        'portfolio',
        'result',
        'selfFundingProgram',
      ],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
