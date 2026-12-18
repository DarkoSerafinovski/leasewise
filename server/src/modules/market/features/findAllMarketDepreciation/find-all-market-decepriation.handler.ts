import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketDepreciation } from 'src/common/entities/market-depreciation.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllMarketDepreciationsHandler {
  constructor(
    @InjectRepository(MarketDepreciation)
    private readonly marketRepo: Repository<MarketDepreciation>,
  ) {}

  async execute(
    category?: 'vehicle' | 'property',
  ): Promise<MarketDepreciation[]> {
    return await this.marketRepo.find({
      where: category ? { category } : {},
      order: { category_name: 'ASC' },
    });
  }
}
