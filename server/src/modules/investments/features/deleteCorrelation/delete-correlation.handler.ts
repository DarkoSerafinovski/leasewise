import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class DeleteCorrelationHandler {
  constructor(
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
  ) {}

  async execute(id: string) {
    const result = await this.correlationRepo.delete(id);
    if (result.affected === 0) {
      throw new EntityNotFoundException('Korelacija');
    }

    return {
      success: true,
      message: 'Korelacija je uspešno obrisana.',
    };
  }
}
