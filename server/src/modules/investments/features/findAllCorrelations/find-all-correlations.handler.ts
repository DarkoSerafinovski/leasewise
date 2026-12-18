import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketCorrelation } from '../../../../common/entities/market-correlations.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllCorrelationsHandler {
  constructor(
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
  ) {}

  async execute(page: number = 1, limit: number = 10) {
    const [data, total] = await this.correlationRepo.findAndCount({
      relations: ['instrument_a', 'instrument_b'],
      select: {
        id: true,
        correlation_coefficient: true,
        last_calculated: true,
        instrument_a: { id: true, ticker: true, name: true },
        instrument_b: { id: true, ticker: true, name: true },
      },
      take: limit,
      skip: (page - 1) * limit,
      order: { last_calculated: 'DESC' },
    });

    console.log(data);
    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}
