import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketDepreciation } from 'src/common/entities/market-depreciation.entity';
import { Repository } from 'typeorm';
import { UpdateMarketDepreciationDto } from './update-market-depreciation.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateMarketDepreciationHandler {
  constructor(
    @InjectRepository(MarketDepreciation)
    private readonly marketRepo: Repository<MarketDepreciation>,
  ) {}

  async execute(
    id: number,
    dto: UpdateMarketDepreciationDto,
  ): Promise<MarketDepreciation> {
    const category = await this.marketRepo.findOne({ where: { id } });
    if (!category) {
      throw new EntityNotFoundException('Kategorija');
    }

    Object.assign(category, dto);
    return await this.marketRepo.save(category);
  }
}
