import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketDepreciation } from 'src/common/entities/market-depreciation.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class FindOneMarketDepreciationHandler {
  constructor(
    @InjectRepository(MarketDepreciation)
    private readonly marketRepo: Repository<MarketDepreciation>,
  ) {}

  async execute(id: number): Promise<MarketDepreciation> {
    const category = await this.marketRepo.findOne({ where: { id } });
    if (!category) {
      throw new EntityNotFoundException('Kategorija');
    }
    return category;
  }
}
