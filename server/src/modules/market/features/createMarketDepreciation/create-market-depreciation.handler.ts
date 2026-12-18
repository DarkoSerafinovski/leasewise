import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketDepreciation } from 'src/common/entities/market-depreciation.entity';
import { Repository } from 'typeorm';
import { CreateMarketDepreciationDto } from './create-market-depreciation.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateMarketDepreciationHandler {
  constructor(
    @InjectRepository(MarketDepreciation)
    private readonly marketRepo: Repository<MarketDepreciation>,
  ) {}

  async execute(dto: CreateMarketDepreciationDto): Promise<MarketDepreciation> {
    const existing = await this.marketRepo.findOne({
      where: { category_name: dto.category_name },
    });
    if (existing) {
      throw new DomainConflictException(
        `Kategorija '${dto.category_name}' već postoji.`,
      );
    }

    const category = this.marketRepo.create(dto);
    return await this.marketRepo.save(category);
  }
}
