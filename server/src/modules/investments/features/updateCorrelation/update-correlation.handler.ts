import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class UpdateCorrelationHandler {
  constructor(
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
  ) {}

  async execute(id: string, coefficient: number) {
    const correlation = await this.correlationRepo.findOne({ where: { id } });
    if (!correlation) {
      throw new EntityNotFoundException('Korelacija ');
    }

    correlation.correlation_coefficient = coefficient;
    correlation.last_calculated = new Date();
    return await this.correlationRepo.save(correlation);
  }
}
